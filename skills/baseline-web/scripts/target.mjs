#!/usr/bin/env node
// Prints the Baseline target of the project and, for each feature id, if it is inside the target.
import { parseArgs } from "node:util";
import { dataSource, describe, features, InputError, isInTarget, nameOf, parseDate, resolveTarget, run } from "./baseline.mjs";

const HELP = `Usage: node target.mjs [feature-id ...] [--target widely|newly|YEAR] [--date YYYY-MM-DD] [--json]

Without ids it prints the target. With web-features ids, such as "popover", it also prints their status.
Exit code: 0 all inside the target, 1 a feature is too new, 2 wrong use.`;

run(() => {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { target: { type: "string" }, date: { type: "string" }, json: { type: "boolean" }, help: { type: "boolean", short: "h" } },
  });
  if (values.help) return console.log(HELP), 0;
  const target = resolveTarget(process.cwd(), values.date === undefined ? undefined : parseDate(values.date), values.target);
  const rows = positionals.map((id) => {
    const feature = features.get(id);
    if (!feature) {
      const similar = [...features.keys()].filter((key) => key.includes(id)).slice(0, 5);
      throw new InputError(`"${id}" is not a web-features id.${similar.length > 0 ? ` Similar: ${similar.join(", ")}.` : ""}`);
    }
    return { feature: id, inTarget: isInTarget(feature, target), status: describe(feature, target.date) };
  });
  if (values.json) console.log(JSON.stringify({ target: nameOf(target), from: target.from, note: target.note, allow: target.allow, data: dataSource, features: rows }, null, 2));
  else {
    console.log(`Target: ${nameOf(target)} (${target.from})`);
    if (target.note) console.log(`Note: ${target.note}`);
    for (const row of rows) console.log(`${row.inTarget ? "ok     " : "too new"}  ${row.feature}  ${row.status}`);
  }
  return rows.some((row) => !row.inTarget) ? 1 : 0;
});
