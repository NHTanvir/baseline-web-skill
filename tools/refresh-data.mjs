// Dev only: writes data/features.json from the pinned web-features package. `--check` compares and writes nothing.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const data = join(root, "skills/baseline-web/data");
const source = join(root, "node_modules/web-features");
/** @param {string} file */
const read = (file) => JSON.parse(readFileSync(join(source, file), "utf8"));

/** @param {string | undefined} date A few dates start with "≤": the feature is at least that old. */
const clean = (date) => date?.replace("≤", "") ?? null;

const rows = Object.entries(/** @type {Record<string, any>} */ (read("data.json").features))
  .filter(([, feature]) => feature.kind === "feature")
  .sort(([a], [b]) => (a < b ? -1 : 1))
  .map(([id, { name, status }]) => {
    const row = [name, status.baseline || "limited", clean(status.baseline_low_date), clean(status.baseline_high_date)];
    return `    ${JSON.stringify(id)}: ${JSON.stringify(row)}`;
  });
const json = `{
  "source": "web-features ${read("package.json").version}, Apache-2.0, see NOTICE.md",
  "columns": ["name", "status", "low", "high"],
  "features": {
${rows.join(",\n")}
  }
}
`;

const outputs = { "features.json": json, "LICENSE-web-features.txt": readFileSync(join(source, "LICENSE.txt"), "utf8") };
for (const [name, text] of Object.entries(outputs)) {
  const file = join(data, name);
  if (!process.argv.includes("--check")) writeFileSync(file, text);
  else if (readFileSync(file, "utf8") !== text) {
    console.error(`${name} is not up to date. Run: npm run refresh`);
    process.exitCode = 1;
  }
}
