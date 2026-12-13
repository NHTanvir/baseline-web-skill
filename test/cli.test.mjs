// The commands as an agent runs them: output, JSON and exit codes.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

const scripts = join(import.meta.dirname, "../skills/baseline-web/scripts");
const root = mkdtempSync(join(tmpdir(), "baseline-cli-"));
after(() => rmSync(root, { recursive: true }));
mkdirSync(join(root, ".git"));
mkdirSync(join(root, "src/node_modules"), { recursive: true });
writeFileSync(join(root, ".web-target.json"), `{ "baseline": 2024, "allow": ["text-wrap-pretty"] }`);
writeFileSync(join(root, "src/menu.css"), "a { anchor-name: --a }\nb { text-wrap: pretty }\n/* baseline-ok: field-sizing */\nc { field-sizing: content }\n");
writeFileSync(join(root, "src/old.css"), "a:has(b) { color: red }\n");
writeFileSync(join(root, "src/notes.md"), "anchor-name: --a");
writeFileSync(join(root, "src/node_modules/lib.css"), "a { anchor-name: --a }");

/** @param {string} script @param {string[]} args */
function runScript(script, ...args) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [join(scripts, script), ...args, "--date", "2026-12-13"], { cwd: root, encoding: "utf8" });
  return { status, stdout, stderr };
}

test("check: a finding has place, status, fallback and guide, and the exit code is 1", () => {
  const { status, stdout } = runScript("check.mjs", "src", "--json");
  assert.equal(status, 1);
  const { target, files, findings } = JSON.parse(stdout);
  assert.deepEqual([target, files, findings.length], ["Baseline 2024", 2, 1]);
  const [{ file, line, column, feature, fallback, guide }] = findings;
  assert.deepEqual([file, line, column, feature, guide], [join("src", "menu.css"), 1, 5, "anchor-positioning", "guides/popover-menu.md"]);
  assert.match(fallback, /getBoundingClientRect/);
  assert.match(runScript("check.mjs", "src").stdout, /menu\.css:1:5 {2}anchor-positioning\n[\s\S]*2 files checked, 1 use is above the target\./);
});

test("check: exit code 0 without findings, and --target wins over the file", () => {
  assert.deepEqual(runScript("check.mjs", "src/old.css", "src/notes.md").status, 0);
  assert.equal(runScript("check.mjs", "src/old.css", "--target", "2022").status, 1);
  assert.equal(runScript("check.mjs", "src/old.css", "--target", "widely").status, 0);
});

test("wrong use gives one line on stderr and exit code 2", () => {
  for (const args of [["check.mjs"], ["check.mjs", "gone.css"], ["check.mjs", "src", "--target", "soon"], ["check.mjs", "src", "--nope"], ["target.mjs", "popo"], ["find.mjs"]]) {
    const { status, stderr, stdout } = runScript(args[0] ?? "", ...args.slice(1));
    assert.equal(status, 2, args.join(" "));
    assert.match(stderr, /^error: /);
    assert.equal(stdout, "");
  }
});

test("target: prints the source of the target and the status of a feature", () => {
  const { status, stdout } = runScript("target.mjs", "has", "popover");
  assert.equal(status, 1);
  assert.match(stdout, /^Target: Baseline 2024 \(.*\.web-target\.json\)\nok {7}has {2}Widely available since 2026-06-19\ntoo new {2}popover /);
  assert.equal(runScript("target.mjs", "has").status, 0);
});

test("find: shows the guide and the status, 1 when nothing matches", () => {
  const { status, stdout } = runScript("find.mjs", "dropdown menu");
  assert.equal(status, 0);
  assert.match(stdout, /popover-menu: .+\n.+popover-menu\.md\n {2}too new {2}popover/);
  assert.equal(runScript("find.mjs", "quantum").status, 1);
});
