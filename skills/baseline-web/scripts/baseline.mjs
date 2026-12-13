// Baseline data, dates and targets. Everything is read from files next to this script or in the project.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

/** Wrong use or unreadable input: the scripts print the message and exit with 2. */
export class InputError extends Error {}

/**
 * @typedef {{ id: string, name: string, status: "high" | "low" | "limited", low: string | null, high: string | null }} Feature
 * @typedef {{ level: "widely" | "newly" | number, date: string, allow: string[], from: string, note: string }} Target
 */

const MONTHS_TO_WIDELY = 30;
const raw = JSON.parse(readFileSync(join(import.meta.dirname, "../data/features.json"), "utf8"));

/** @type {Map<string, Feature>} */
export const features = new Map(
  Object.entries(raw.features).map(([id, [name, status, low, high]]) => [id, { id, name, status, low, high }]),
);
export const dataSource = String(raw.source);

export const today = () => new Date().toISOString().slice(0, 10);

/** @param {unknown} text */
export function parseDate(text) {
  const date = typeof text === "string" && /^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(`${text}T00:00:00Z`) : null;
  if (!date || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text) {
    throw new InputError(`"${text}" is not a date. Use YYYY-MM-DD.`);
  }
  return /** @type {string} */ (text);
}

/**
 * Same day some months later, or the last day of that month when it is shorter.
 * @param {string} date @param {number} months
 */
export function addMonths(date, months) {
  const [year = 0, month = 0, day = 0] = date.split("-").map(Number);
  const last = new Date(Date.UTC(year, month - 1 + months + 1, 0));
  last.setUTCDate(Math.min(day, last.getUTCDate()));
  return last.toISOString().slice(0, 10);
}

/**
 * The day a feature became, or will become, widely available. Null when it is not in all core browsers.
 * @param {Feature} feature
 */
export function widelyFrom(feature) {
  return feature.high ?? (feature.low && addMonths(feature.low, MONTHS_TO_WIDELY));
}

/**
 * May this feature be used without a fallback?
 * @param {Feature} feature @param {Target} target
 */
export function isInTarget(feature, target) {
  if (target.allow.includes(feature.id)) return true;
  if (feature.low === null) return false;
  if (target.level === "newly") return feature.low <= target.date;
  if (target.level === "widely") return /** @type {string} */ (widelyFrom(feature)) <= target.date;
  return feature.low <= `${target.level}-12-31`;
}

/** @param {Feature} feature @param {string} date */
export function describe(feature, date) {
  const widely = widelyFrom(feature);
  if (feature.low === null || widely === null) return "Limited availability: not in all core browsers";
  if (feature.low > date) return `Newly available from ${feature.low}`;
  return widely <= date ? `Widely available since ${widely}` : `Newly available since ${feature.low}, widely available from ${widely}`;
}

/** @param {Target} target */
export function nameOf({ level, date }) {
  return typeof level === "number" ? `Baseline ${level}` : `Baseline ${level} available on ${date}`;
}

/** @param {unknown} value @param {string} from @returns {Target["level"]} */
function parseLevel(value, from) {
  if (value === "widely" || value === "newly") return value;
  const year = typeof value === "string" && /^\d{4}$/.test(value) ? Number(value) : value;
  if (typeof year === "number" && Number.isInteger(year) && year >= 2015 && year <= 2100) return year;
  throw new InputError(`${from}: the Baseline target must be "widely", "newly" or a year from 2015, not ${JSON.stringify(value)}.`);
}

/** @param {string} file */
function readText(file) {
  try {
    return readFileSync(file, "utf8");
  } catch (error) {
    throw new InputError(`Cannot read ${file}: ${/** @type {Error} */ (error).message}`);
  }
}

/** @param {string} file @returns {any} */
function readJson(file) {
  try {
    return JSON.parse(readText(file));
  } catch (error) {
    if (error instanceof InputError) throw error;
    throw new InputError(`${file} is not valid JSON: ${/** @type {Error} */ (error).message}`);
  }
}

/** The production queries of a .browserslistrc file. @param {string} text */
function queriesOfFile(text) {
  /** @type {Record<string, string[]>} */
  const sections = { defaults: [] };
  let names = ["defaults"];
  for (const line of text.split(/\r?\n/).map((item) => item.replace(/#.*/, "").trim())) {
    const section = /^\[(.+)\]$/.exec(line);
    if (section) names = (section[1] ?? "").trim().split(/\s+/);
    else if (line) for (const name of names) (sections[name] ??= []).push(line);
  }
  return sections.production ?? sections.defaults ?? [];
}

/**
 * Reads only the Baseline queries of browserslist. All others are named in the note, not resolved.
 * @param {unknown} queries @param {string} from @param {string} date @returns {Target}
 */
function fromBrowserslist(queries, from, date) {
  const list = (Array.isArray(queries) ? queries : [queries]).flatMap((item) => String(item).split(/,|\s+or\s+/i)).map((item) => item.trim());
  const found = [];
  const ignored = [];
  for (const query of list.filter(Boolean)) {
    const match = /^baseline\s+(?:(widely|newly)\s+available(?:\s+on\s+(\S+))?|(\d{4}))(?:\s+with\s+downstream)?(?:\s+including\s+kaios)?$/i.exec(query);
    if (match) found.push({ level: parseLevel(match[1]?.toLowerCase() ?? match[3], from), date: match[2] ? parseDate(match[2]) : date });
    else ignored.push(query);
  }
  if (found.length > 1) throw new InputError(`${from} has more than one Baseline query. Set the target in .web-target.json.`);
  const [target] = found;
  const rest = ignored.length > 0 ? `Not used: ${ignored.join(", ")}.` : "";
  if (!target) return { level: "widely", date, allow: [], from: "default", note: `${from} has no Baseline query. ${rest}`.trim() };
  return { ...target, allow: [], from, note: rest };
}

/** @param {string} file @param {string} date @returns {Target} */
function fromTargetFile(file, date) {
  const config = readJson(file);
  if (config === null || typeof config !== "object" || Array.isArray(config)) throw new InputError(`${file} must hold an object.`);
  for (const key of Object.keys(config)) if (key !== "baseline" && key !== "allow") throw new InputError(`${file}: unknown key "${key}".`);
  const { baseline = "widely", allow = [] } = config;
  if (!Array.isArray(allow)) throw new InputError(`${file}: "allow" must be a list of web-features ids.`);
  for (const id of allow) if (!features.has(id)) throw new InputError(`${file}: "${id}" in "allow" is not a web-features id.`);
  return { level: parseLevel(baseline, file), date, allow, from: file, note: "" };
}

/**
 * The nearest .web-target.json, browserslist key or .browserslistrc, from `start` up to the root of the repo.
 * @param {string} start @param {string} [date] @param {string} [level] a value from the command line wins
 * @returns {Target}
 */
export function resolveTarget(start, date = today(), level) {
  if (level !== undefined) return { level: parseLevel(level, "--target"), date, allow: [], from: "--target", note: "" };
  for (let folder = resolve(start); ; folder = dirname(folder)) {
    const file = join(folder, ".web-target.json");
    if (existsSync(file)) return fromTargetFile(file, date);
    const rc = join(folder, ".browserslistrc");
    if (existsSync(rc)) return fromBrowserslist(queriesOfFile(readText(rc)), rc, date);
    const manifest = join(folder, "package.json");
    const queries = existsSync(manifest) ? readJson(manifest)?.browserslist : undefined;
    if (queries !== undefined) {
      const own = queries !== null && typeof queries === "object" && !Array.isArray(queries) ? (queries.production ?? queries.defaults ?? []) : queries;
      return fromBrowserslist(own, manifest, date);
    }
    if (existsSync(join(folder, ".git")) || dirname(folder) === folder) break;
  }
  return { level: "widely", date, allow: [], from: "default", note: "" };
}

/** Runs a script: input errors become one line on stderr and exit code 2. @param {() => number} main */
export function run(main) {
  try {
    process.exitCode = main();
  } catch (error) {
    const code = /** @type {{ code?: string }} */ (error).code ?? "";
    if (!(error instanceof InputError) && !code.startsWith("ERR_PARSE_ARGS")) throw error;
    console.error(`error: ${/** @type {Error} */ (error).message}`);
    process.exitCode = 2;
  }
}
