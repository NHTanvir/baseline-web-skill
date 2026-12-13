#!/usr/bin/env node
// Reports web features in CSS, HTML and scripts that are too new for the Baseline target of the project.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { parseArgs } from "node:util";
import { describe, features, InputError, isInTarget, nameOf, parseDate, resolveTarget, run } from "./baseline.mjs";
import { guideFor } from "./guides.mjs";
import { accepted, languages, scan } from "./scan.mjs";

const HELP = `Usage: node check.mjs <file or folder ...> [--target widely|newly|YEAR] [--date YYYY-MM-DD] [--json]

The target comes from .web-target.json or a Baseline query in browserslist, otherwise it is "widely".
Exit code: 0 nothing found, 1 features above the target, 2 wrong use or unreadable file.`;
const SKIP = /^(\..*|node_modules|dist|build|out|coverage|vendor)$/;
const GENERIC = "No guide yet. Test for the feature and keep the page usable without it, or accept it on purpose.";

/** @param {string} path @returns {string[]} */
function filesIn(path) {
  try {
    if (!statSync(path).isDirectory()) return [path];
    return readdirSync(path, { withFileTypes: true })
      .filter((item) => !SKIP.test(item.name) && !item.isSymbolicLink())
      .flatMap((item) => (item.isDirectory() ? filesIn(join(path, item.name)) : [join(path, item.name)]))
      .filter((file) => extname(file).toLowerCase() in languages && !/\.min\.(js|css)$/.test(file))
      .sort();
  } catch (error) {
    throw new InputError(`Cannot read ${path}: ${/** @type {Error} */ (error).message}`);
  }
}

run(() => {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { target: { type: "string" }, date: { type: "string" }, json: { type: "boolean" }, help: { type: "boolean", short: "h" } },
  });
  if (values.help) return console.log(HELP), 0;
  if (positionals.length === 0) throw new InputError(`Name the files to check.\n${HELP}`);
  const target = resolveTarget(process.cwd(), values.date === undefined ? undefined : parseDate(values.date), values.target);
  const files = [...new Set(positionals.flatMap(filesIn))].filter((file) => extname(file).toLowerCase() in languages);

  const findings = files.flatMap((file) => {
    let text = "";
    try {
      text = readFileSync(file, "utf8");
    } catch (error) {
      throw new InputError(`Cannot read ${file}: ${/** @type {Error} */ (error).message}`);
    }
    const language = languages[extname(file).toLowerCase()] ?? "css";
    const ok = accepted(text);
    return scan(text, language).flatMap(({ id, line, column }) => {
      const feature = features.get(id);
      if (!feature || isInTarget(feature, target) || ok.get(line)?.includes(id)) return [];
      const guide = guideFor(id);
      return [{
        file: relative(process.cwd(), file) || file, line, column, feature: id, status: describe(feature, target.date),
        fallback: guide?.fallbacks[id] ?? GENERIC, guide: guide ? `guides/${guide.id}.md` : null,
      }];
    });
  });

  if (values.json) console.log(JSON.stringify({ target: nameOf(target), from: target.from, note: target.note, files: files.length, findings }, null, 2));
  else {
    console.log(`Target: ${nameOf(target)} (${target.from})`);
    if (target.note) console.log(`Note: ${target.note}`);
    for (const item of findings) {
      console.log(`\n${item.file}:${item.line}:${item.column}  ${item.feature}\n  ${item.status}\n  Fallback: ${item.fallback}${item.guide ? `\n  Guide: ${item.guide}` : ""}`);
    }
    const count = findings.length;
    console.log(`\n${files.length} file${files.length === 1 ? "" : "s"} checked, ${count === 0 ? "nothing is" : count === 1 ? "1 use is" : `${count} uses are`} above the target.`);
  }
  return findings.length > 0 ? 1 : 0;
});
