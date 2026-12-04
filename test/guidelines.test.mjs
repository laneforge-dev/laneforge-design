import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { checkText, collectFiles } from "../lint/check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const fixtures = join(here, "fixtures");
const cli = join(here, "..", "lint", "cli.mjs");

async function check(file) {
  return checkText(file, readFileSync(file, "utf8"));
}

/** "line rule" for each problem, to compare against the expected list. */
const summary = (problems) => problems.map((p) => `${p.line} ${p.rule}`);

for (const name of readdirSync(join(fixtures, "good"))) {
  test(`good/${name} has no problems`, async () => {
    assert.deepEqual(await check(join(fixtures, "good", name)), []);
  });
}

test("bad/styles.css: every CSS rule fires", async () => {
  assert.deepEqual(summary(await check(join(fixtures, "bad", "styles.css"))), [
    "1 colour", // hex
    "2 colour", // named
    "3 colour", // rgb()
    "4 colour", // oklch()
    "5 font", // font-family stack
    "6 font", // font shorthand with family
    "7 radius",
    "8 radius",
    "9 gloss", // text-shadow
    "10 gloss", // filter: drop-shadow
    "11 gloss", // linear-gradient
    "12 motion", // 500ms transition
    "13 motion", // 1s transition-duration
    "14 colour", // @apply bg-[#fff]
    "15 colour", // ignore without a reason does not silence…
    "15 ignore", // …and is reported itself
  ]);
});

test("bad/component.tsx: every Tailwind rule fires", async () => {
  assert.deepEqual(summary(await check(join(fixtures, "bad", "component.tsx"))), [
    "2 colour",
    "3 colour",
    "4 colour",
    "5 colour",
    "6 colour",
    "7 colour",
    "8 radius",
    "9 radius",
    "10 font",
    "11 font",
    "12 gloss",
    "13 gloss",
    "14 gloss",
    "15 gloss",
    "16 gloss",
    "17 gloss",
    "18 motion",
    "19 motion",
    "20 colour",
  ]);
});

test("bad/page.astro: classes, style attributes and <style> blocks", async () => {
  assert.deepEqual(summary(await check(join(fixtures, "bad", "page.astro"))), ["5 colour", "6 colour", "10 gloss"]);
});

test("stylelint-disable comments do not silence a finding", async () => {
  const problems = await checkText("x.css", "/* stylelint-disable */\n.a { color: #fff; }\n");
  assert.deepEqual(summary(problems), ["2 colour"]);
});

test("guidelines-ignore works on the same line and the line above, not further", async () => {
  const css = [
    ".a { color: #fff; } /* guidelines-ignore: same line */",
    "/* guidelines-ignore: line above */",
    ".b { color: #fff; }",
    "/* guidelines-ignore: two lines above */",
    "",
    ".c { color: #fff; }",
  ].join("\n");
  assert.deepEqual(summary(await checkText("x.css", css)), ["6 colour"]);
});

test("guidelines-ignore-file skips the whole file but still needs a reason", async () => {
  assert.deepEqual(await checkText("x.css", "/* guidelines-ignore-file: vendored */\n.a { color: red; }"), []);
  assert.deepEqual(summary(await checkText("x.css", "/* guidelines-ignore-file */\n.a { color: red; }")), [
    "1 ignore",
    "2 colour",
  ]);
});

test("unknown extensions are not checked", async () => {
  assert.deepEqual(await checkText("notes.md", "bg-[#fff] color: #fff"), []);
});

test("collectFiles expands directories and honours --ignore", async () => {
  const files = await collectFiles(["test/fixtures"], {
    cwd: join(here, ".."),
    ignore: ["test/fixtures/bad/**"],
  });
  assert.ok(files.length > 0);
  assert.ok(files.every((f) => f.includes(join("fixtures", "good"))));
});

test("CLI exit codes: 0 clean, 1 problems, 2 usage", () => {
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd: join(here, ".."), encoding: "utf8" });
  assert.equal(run("test/fixtures/good").status, 0);
  const bad = run("test/fixtures/bad");
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /test\/fixtures\/bad\/styles\.css:1:13 {2}colour {2}/);
  assert.equal(run().status, 2);
  assert.equal(run("does-not-exist/**/*.css").status, 2);
});
