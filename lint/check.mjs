// Core of `laneforge-guidelines`: collect files, run Stylelint and the Tailwind scanner,
// apply `guidelines-ignore:` comments, and report.
import { existsSync, readFileSync, statSync } from "node:fs";
import { glob } from "node:fs/promises";
import { extname, isAbsolute, join, matchesGlob, relative, resolve } from "node:path";
import stylelint from "stylelint";
import config, { colorFunctions, radiusProperty } from "./stylelint.config.mjs";
import { scanClasses } from "./tailwind.mjs";

const cssExts = new Set([".css", ".pcss", ".postcss"]);
const htmlExts = new Set([".html", ".htm", ".astro", ".vue", ".svelte"]);
const scriptExts = new Set([".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".mts", ".cts", ".mdx"]);
export const extensions = [...cssExts, ...htmlExts, ...scriptExts].map((e) => e.slice(1));

export const defaultIgnores = [
  "**/node_modules/**",
  "**/.git/**",
  "**/dist/**",
  "**/build/**",
  "**/coverage/**",
  "**/.astro/**",
  "**/target/**",
  "**/*.min.*",
];

const ignoreRe = /guidelines-ignore(-file)?\b(?::([^\n]*))?/g;

/** Strip comment closers and JSX braces from the text after `guidelines-ignore:`. */
function reasonOf(raw) {
  return (raw ?? "").replace(/(\*\/|-->|\}|\*\/\s*\})\s*$/, "").trim();
}

/** Find ignore comments. Returns { file: bool, lines: Set<number>, bad: problems[] }. */
export function readIgnores(text) {
  const lines = new Set();
  const bad = [];
  let file = false;
  text.split("\n").forEach((lineText, i) => {
    ignoreRe.lastIndex = 0;
    for (let m; (m = ignoreRe.exec(lineText)); ) {
      const reason = reasonOf(m[2]);
      if (!reason || m[2] === undefined) {
        bad.push({
          line: i + 1,
          column: m.index + 1,
          rule: "ignore",
          message: `"guidelines-ignore${m[1] ?? ""}" needs a reason: guidelines-ignore${m[1] ?? ""}: <why>.`,
        });
      } else if (m[1]) {
        file = true;
      } else {
        lines.add(i + 1);
      }
    }
  });
  return { file, lines, bad };
}

function guidelineOf(warning) {
  const { rule, text } = warning;
  if (rule === "color-no-hex" || rule === "color-named") return "colour";
  if (rule === "property-disallowed-list") return "gloss";
  if (rule === "function-disallowed-list") {
    const fn = /"([\w-]+)"/.exec(text)?.[1];
    return colorFunctions.includes(fn) ? "colour" : "gloss";
  }
  if (rule === "declaration-property-value-disallowed-list") {
    const prop = /for property "([\w-]+)"/.exec(text)?.[1] ?? "";
    if (/filter$/.test(prop)) return "gloss";
    if (/^font/.test(prop)) return "font";
    if (radiusProperty.test(prop)) return "radius";
    if (/^transition/.test(prop)) return "motion";
  }
  if (rule === "CssSyntaxError") return "syntax";
  return rule;
}

const hints = {
  colour: "Use a colour token (var(--…) or its Tailwind name).",
  font: "Use var(--font-ui) or var(--font-code).",
  radius: "Use var(--r-sm|md|lg).",
  gloss: "No glows, glossy effects or decorative gradients.",
  motion: "Keep state changes around 150ms, at most 300ms.",
};

/**
 * Check one file's text. Returns problems after ignores are applied.
 * @param {string} filename used to pick the checks by extension
 * @param {string} text
 */
export async function checkText(filename, text) {
  const ext = extname(filename).toLowerCase();
  const ignores = readIgnores(text);
  if (ignores.file) return ignores.bad;

  const problems = [];
  if (cssExts.has(ext) || htmlExts.has(ext)) {
    const { results } = await stylelint.lint({
      code: text,
      codeFilename: resolve(filename),
      config,
      ignoreDisables: true,
      // The CLI decides which files to check; never let a consumer's .stylelintignore drop one.
      disableDefaultIgnores: true,
      ignorePath: [],
    });
    for (const w of results[0]?.warnings ?? []) {
      const rule = guidelineOf(w);
      const message = w.text.replace(/\s*\([\w-]+\)$/, "");
      problems.push({ line: w.line, column: w.column, rule, message: hints[rule] ? `${message}. ${hints[rule]}` : message });
    }
  }
  if (cssExts.has(ext)) problems.push(...scanClasses(text, { applyOnly: true }));
  else if (htmlExts.has(ext) || scriptExts.has(ext)) problems.push(...scanClasses(text));

  const kept = problems.filter((p) => !ignores.lines.has(p.line) && !ignores.lines.has(p.line - 1));
  return [...kept, ...ignores.bad].sort((a, b) => a.line - b.line || a.column - b.column);
}

/** Expand CLI patterns (globs, files or directories) into a sorted list of files. */
export async function collectFiles(patterns, { cwd = process.cwd(), ignore = [] } = {}) {
  const excludes = [...defaultIgnores, ...ignore];
  const isExcluded = (p) => {
    const rel = (isAbsolute(p) ? relative(cwd, p) : p).split("\\").join("/");
    return excludes.some((g) => matchesGlob(rel, g) || matchesGlob(`./${rel}`, g));
  };
  const found = new Set();
  for (const pattern of patterns) {
    const abs = resolve(cwd, pattern);
    if (existsSync(abs) && statSync(abs).isFile()) {
      if (!isExcluded(abs)) found.add(abs);
      continue;
    }
    const globPattern =
      existsSync(abs) && statSync(abs).isDirectory() ? join(pattern, `**/*.{${extensions.join(",")}}`) : pattern;
    for await (const entry of glob(globPattern, { cwd, exclude: (p) => isExcluded(typeof p === "string" ? p : join(p.parentPath, p.name)) })) {
      const file = resolve(cwd, entry);
      if (isExcluded(file) || !statSync(file).isFile()) continue;
      if (!extensions.includes(extname(file).slice(1).toLowerCase())) continue;
      found.add(file);
    }
  }
  return [...found].sort();
}

/** Check files on disk. Returns [{ file, problems }] for files with problems. */
export async function checkFiles(files) {
  const out = [];
  for (const file of files) {
    const problems = await checkText(file, readFileSync(file, "utf8"));
    if (problems.length) out.push({ file, problems });
  }
  return out;
}
