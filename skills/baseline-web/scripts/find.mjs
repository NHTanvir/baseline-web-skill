#!/usr/bin/env node
// Finds the guide for a task by its keywords, and says which of its features are too new for the project.
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { describe, features, InputError, isInTarget, nameOf, parseDate, resolveTarget, run } from "./baseline.mjs";
import { guides } from "./guides.mjs";

const HELP = `Usage: node find.mjs "<2 to 5 words>" [--target widely|newly|YEAR] [--date YYYY-MM-DD]
       node find.mjs --list

Exit code: 0 found, 1 no guide matches, 2 wrong use.`;

/** @param {string} text */
const words = (text) => text.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 1).map((word) => word.replace(/(?<=..)(ing|s)$/, ""));

/** Best guides first. @param {string} task */
export function search(task) {
  const wanted = new Set(words(task));
  const scored = guides.map((guide) => {
    const title = new Set(words(`${guide.id} ${guide.title}`));
    const keys = new Set(words([...guide.keywords, ...guide.features].join(" ")));
    let score = 0;
    for (const word of wanted) score += (title.has(word) ? 3 : 0) + (keys.has(word) ? 2 : 0);
    return { guide, score };
  });
  // One common word, such as "light", is not enough when another guide matches much better.
  const least = Math.max(1, ...scored.map((item) => item.score)) / 2;
  return scored.filter((item) => item.score >= least).sort((a, b) => b.score - a.score || a.guide.id.localeCompare(b.guide.id));
}

if (process.argv[1] === import.meta.filename) run(() => {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { target: { type: "string" }, date: { type: "string" }, list: { type: "boolean" }, help: { type: "boolean", short: "h" } },
  });
  if (values.help) return console.log(HELP), 0;
  if (!values.list && positionals.length === 0) throw new InputError(`Say what you want to build.\n${HELP}`);
  const found = values.list ? guides : search(positionals.join(" ")).slice(0, 3).map((item) => item.guide);
  if (found.length === 0) return console.log("No guide matches. Try other words, or --list."), 1;
  const target = resolveTarget(process.cwd(), values.date === undefined ? undefined : parseDate(values.date), values.target);
  console.log(`Target: ${nameOf(target)} (${target.from})`);
  for (const guide of found) {
    console.log(`\n${guide.id}: ${guide.title}\n  ${resolve(import.meta.dirname, "../guides", `${guide.id}.md`)}`);
    for (const id of guide.features) {
      const feature = features.get(id);
      if (feature) console.log(`  ${isInTarget(feature, target) ? "ok     " : "too new"}  ${id}  ${describe(feature, target.date)}`);
    }
  }
  return 0;
});
