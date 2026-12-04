#!/usr/bin/env node
// laneforge-guidelines: check CSS, HTML-like and script files against GUIDELINES.md.
import { relative } from "node:path";
import { parseArgs } from "node:util";
import { checkFiles, collectFiles, extensions } from "./check.mjs";

const usage = `Usage: laneforge-guidelines [--ignore <glob>]... <file|dir|glob>...

Checks files against the Laneforge design guidelines (colours, fonts, radii,
glows/gradients, motion). Directories are scanned for: ${extensions.join(", ")}.

  --ignore <glob>  Skip matching files (repeatable), e.g. token files or vendored copies.
  -h, --help       Show this help.

Silence one finding with a comment on the same line or the line above:
  /* guidelines-ignore: <reason> */
Skip a whole file with: guidelines-ignore-file: <reason>

Exit codes: 0 clean, 1 problems found, 2 usage error or no files matched.`;

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: { ignore: { type: "string", multiple: true, default: [] }, help: { type: "boolean", short: "h" } },
  });
} catch (e) {
  console.error(`${e.message}\n\n${usage}`);
  process.exit(2);
}

if (args.values.help) {
  console.log(usage);
  process.exit(0);
}
if (!args.positionals.length) {
  console.error(usage);
  process.exit(2);
}

const files = await collectFiles(args.positionals, { ignore: args.values.ignore });
if (!files.length) {
  console.error(`laneforge-guidelines: no files matched ${args.positionals.map((p) => `"${p}"`).join(" ")}.`);
  process.exit(2);
}

const results = await checkFiles(files);
let count = 0;
for (const { file, problems } of results) {
  const name = relative(process.cwd(), file);
  for (const p of problems) {
    count++;
    console.log(`${name}:${p.line}:${p.column}  ${p.rule}  ${p.message}`);
  }
}

if (count) {
  console.log(
    `\n${count} problem${count === 1 ? "" : "s"} in ${results.length} file${results.length === 1 ? "" : "s"} (${files.length} checked). ` +
      `See https://github.com/laneforge-dev/laneforge-design/blob/main/GUIDELINES.md#checking`,
  );
  process.exit(1);
}
console.log(`laneforge-guidelines: ${files.length} file${files.length === 1 ? "" : "s"} clean.`);
