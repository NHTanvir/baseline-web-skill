// Dates and targets. Nothing here depends on the day the tests run.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { addMonths, describe, features, InputError, isInTarget, parseDate, resolveTarget, widelyFrom } from "../skills/baseline-web/scripts/baseline.mjs";

const DAY = "2026-12-13";
/** @param {string | null} low @returns {import("../skills/baseline-web/scripts/baseline.mjs").Feature} */
const feature = (low) => ({ id: "x", name: "X", status: low ? "low" : "limited", low, high: null });
/** @param {"widely" | "newly" | number} level @param {string} [date] @param {string[]} [allow] */
const target = (level, date = DAY, allow = []) => ({ level, date, allow, from: "test", note: "" });

/** Writes files into a temporary repo and resolves the target from `start`. @param {Record<string, unknown>} files */
function resolveIn(files, start = ".") {
  const root = mkdtempSync(join(tmpdir(), "baseline-"));
  try {
    mkdirSync(join(root, ".git"));
    mkdirSync(join(root, start), { recursive: true });
    for (const [name, content] of Object.entries(files)) {
      mkdirSync(dirname(join(root, name)), { recursive: true });
      writeFileSync(join(root, name), typeof content === "string" ? content : JSON.stringify(content));
    }
    return resolveTarget(join(root, start), DAY);
  } finally {
    rmSync(root, { recursive: true });
  }
}

test("30 months later, also at the end of a month and over a leap day", () => {
  assert.equal(addMonths("2024-06-11", 30), "2026-12-11");
  assert.equal(addMonths("2023-08-31", 30), "2026-02-28");
  assert.equal(addMonths("2021-08-31", 30), "2024-02-29");
  assert.equal(addMonths("2024-02-29", 30), "2026-08-29");
  assert.equal(addMonths("2024-07-01", 30), "2027-01-01");
});

test("the 30 months give the same date as the data for every widely available feature", () => {
  const widely = [...features.values()].filter((item) => item.high !== null);
  assert.ok(widely.length > 500);
  for (const item of widely) assert.equal(addMonths(/** @type {string} */ (item.low), 30), item.high, item.id);
});

test("widely available starts on the day itself, not one day earlier", () => {
  const item = feature("2024-06-13");
  assert.equal(widelyFrom(item), "2026-12-13");
  assert.equal(isInTarget(item, target("widely", "2026-12-12")), false);
  assert.equal(isInTarget(item, target("widely", "2026-12-13")), true);
});

test("newly available starts on the day itself", () => {
  assert.equal(isInTarget(feature("2026-12-13"), target("newly", "2026-12-12")), false);
  assert.equal(isInTarget(feature("2026-12-13"), target("newly", "2026-12-13")), true);
});

test("a year includes December 31 and not January 1", () => {
  assert.equal(isInTarget(feature("2024-12-31"), target(2024)), true);
  assert.equal(isInTarget(feature("2025-01-01"), target(2024)), false);
  assert.equal(isInTarget(feature("2023-05-09"), target(2024)), true);
});

test("a feature with limited availability is above every target until it is allowed", () => {
  for (const level of /** @type {const} */ (["widely", "newly", 2026])) assert.equal(isInTarget(feature(null), target(level)), false);
  assert.equal(isInTarget(feature(null), target("widely", DAY, ["x"])), true);
});

test("the status text names the right date", () => {
  assert.equal(describe(feature("2024-06-13"), "2026-12-12"), "Newly available since 2024-06-13, widely available from 2026-12-13");
  assert.equal(describe(feature("2024-06-13"), "2026-12-13"), "Widely available since 2026-12-13");
  assert.match(describe(feature(null), DAY), /^Limited/);
});

test("dates that do not exist are refused", () => {
  assert.equal(parseDate("2024-02-29"), "2024-02-29");
  for (const text of ["2025-02-29", "2024-13-01", "13.12.2026", "2026-1-1", ""]) assert.throws(() => parseDate(text), InputError);
});

test("without any config the target is widely available", () => {
  const found = resolveIn({ "package.json": { name: "app" } });
  assert.deepEqual([found.level, found.date, found.from], ["widely", DAY, "default"]);
});

test("browserslist: the Baseline queries are read, others are named", () => {
  assert.equal(resolveIn({ "package.json": { browserslist: "baseline newly available" } }).level, "newly");
  assert.equal(resolveIn({ "package.json": { browserslist: ["baseline 2022 with downstream"] } }).level, 2022);
  assert.equal(resolveIn({ "package.json": { browserslist: { production: ["Baseline 2023"], development: ["last 1 chrome version"] } } }).level, 2023);
  const dated = resolveIn({ ".browserslistrc": "# our users\nbaseline widely available on 2025-05-01\nie 11\n" });
  assert.deepEqual([dated.level, dated.date, dated.note], ["widely", "2025-05-01", "Not used: ie 11."]);
  const sections = resolveIn({ ".browserslistrc": "[development]\nlast 1 chrome version\n[production staging]\nbaseline 2024\n" });
  assert.equal(sections.level, 2024);
  const none = resolveIn({ "package.json": { browserslist: ["> 0.5%", "not dead"] } });
  assert.deepEqual([none.level, none.from], ["widely", "default"]);
  assert.match(none.note, /has no Baseline query. Not used: > 0.5%, not dead\./);
});

test("the nearest config wins, and .web-target.json wins over browserslist in the same folder", () => {
  const files = { ".web-target.json": { baseline: "newly" }, "package.json": { browserslist: "baseline 2021" }, "apps/shop/package.json": { browserslist: "baseline 2023" } };
  assert.equal(resolveIn(files).level, "newly");
  assert.equal(resolveIn(files, "apps/shop/src").level, 2023);
  assert.equal(resolveIn(files, "apps/admin").level, "newly");
});

test("a wrong target file is an error and not the default", () => {
  for (const content of ["{", "[]", { baseline: "wide" }, { baseline: 2014 }, { baseline: 2024.5 }, { allow: ["pop-over"] }, { allow: "popover" }, { target: 2024 }]) {
    assert.throws(() => resolveIn({ ".web-target.json": content }), InputError, JSON.stringify(content));
  }
  assert.throws(() => resolveIn({ "package.json": { browserslist: ["baseline 2022", "baseline 2024"] } }), /more than one Baseline query/);
});
