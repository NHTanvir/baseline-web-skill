// Reads the guides: frontmatter, and the fallback line of each feature.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const folder = join(import.meta.dirname, "../guides");

/** @typedef {{ id: string, title: string, keywords: string[], features: string[], fallbacks: Record<string, string>, text: string }} Guide */

/** @param {string} id @param {string} text @returns {Guide} */
export function parseGuide(id, text) {
  /** @param {string} key */
  const list = (key) => (new RegExp(`^${key}: \\[(.*)\\]$`, "m").exec(text)?.[1] ?? "").split(",").map((item) => item.trim()).filter(Boolean);
  const section = /^## Fallback\n([\s\S]*?)(?=^## |$(?![\s\S]))/m.exec(text)?.[1] ?? "";
  const fallbacks = Object.fromEntries([...section.matchAll(/^- `([a-z0-9-]+)`: (.+)$/gm)].map((match) => [match[1], match[2]]));
  return { id, title: /^# (.+)$/m.exec(text)?.[1] ?? "", keywords: list("keywords"), features: list("features"), fallbacks, text };
}

export const guides = readdirSync(folder)
  .filter((file) => file.endsWith(".md"))
  .sort()
  .map((file) => parseGuide(file.slice(0, -3), readFileSync(join(folder, file), "utf8")));

/** @param {string} feature */
export const guideFor = (feature) => guides.find((guide) => guide.fallbacks[feature] !== undefined);
