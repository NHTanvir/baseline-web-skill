// Guides are small, complete and agree with the data and with the scanner.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { features } from "../skills/baseline-web/scripts/baseline.mjs";
import { search } from "../skills/baseline-web/scripts/find.mjs";
import { guides } from "../skills/baseline-web/scripts/guides.mjs";
import { patterns } from "../skills/baseline-web/scripts/patterns.mjs";
import { scan } from "../skills/baseline-web/scripts/scan.mjs";

const skill = join(import.meta.dirname, "../skills/baseline-web");
/** @type {Record<string, import("../skills/baseline-web/scripts/scan.mjs").Language>} */
const fences = { css: "css", html: "html", js: "js" };

for (const guide of guides) {
  test(`${guide.id}: complete, small and true to the data`, () => {
    assert.match(guide.text, /^---\nid: .+\nkeywords: \[.+\]\nfeatures: \[.+\]\n---\n# .+\n\n[\s\S]+\n## Pattern\n[\s\S]+\n## Fallback\n[\s\S]+\n## Avoid\n[\s\S]+\n## Source\n/);
    assert.ok(guide.text.includes(`\nid: ${guide.id}\n`), "id and file name differ");
    assert.ok(Buffer.byteLength(guide.text) <= 6144 && guide.text.split("\n").length <= 120, "too long");
    assert.deepEqual(Object.keys(guide.fallbacks).sort(), [...guide.features].sort(), "each feature needs one fallback line");
    for (const id of guide.features) assert.ok(features.has(id), `${id} is not a web-features id`);
  });

  test(`${guide.id}: the pattern uses the features that the guide names`, () => {
    const found = new Set();
    for (const [, fence = "", code = ""] of guide.text.matchAll(/```(\w+)\n([\s\S]*?)```/g)) {
      assert.ok(fences[fence], `no scanner for ${fence}`);
      // Guarded and accepted uses count here too.
      for (const { id } of scan(code.replace(/@supports[^{]*/g, "@media all ").replace(/^ *if \(!.*$/gm, ""), fences[fence] ?? "css")) found.add(id);
    }
    for (const id of guide.features.filter((item) => patterns.some((pattern) => pattern.id === item))) assert.ok(found.has(id), `${id} is not in the pattern`);
  });
}

test("a feature has one guide", () => {
  const all = guides.flatMap((guide) => guide.features);
  assert.equal(new Set(all).size, all.length);
});

test("find puts the right guide first", () => {
  /** @param {string} task */
  const first = (task) => search(task)[0]?.guide.id;
  assert.equal(first("modal dialog"), "dialog");
  assert.equal(first("light dismiss menu"), "popover-menu");
  assert.equal(first("auto resize textarea"), "growing-textarea");
  assert.equal(first("toggle dark theme"), "dark-mode");
  assert.equal(first("fetch timeout"), "cancel-requests");
  assert.equal(search("quantum flux").length, 0);
});

test("the skill text does not give orders to the host or ask for credit", () => {
  for (const text of [readFileSync(join(skill, "SKILL.md"), "utf8"), ...guides.map((guide) => guide.text)]) {
    assert.doesNotMatch(text, /\bMANDATORY\b|(ignore|override|disregard) (your|the|all) (system|previous)|mention (of )?(this skill|baseline-web) in|@latest/i);
  }
});

test("the scripts use no network, no shell and no packages", () => {
  for (const file of ["baseline", "check", "find", "guides", "patterns", "scan", "target"]) {
    const code = readFileSync(join(skill, `scripts/${file}.mjs`), "utf8");
    assert.doesNotMatch(code, /\bfetch\s*\(|\beval\s*\(|new Function|writeFile/);
    for (const [, from = ""] of code.matchAll(/ from "([^"]+)"/g)) assert.match(from, /^(node:(fs|path|util)|\.\/[a-z]+\.mjs)$/);
  }
});
