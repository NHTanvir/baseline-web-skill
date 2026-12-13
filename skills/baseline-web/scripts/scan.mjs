// Finds feature uses in source text. Comments and strings are blanked first; every character keeps its position.
import { patterns } from "./patterns.mjs";

/**
 * @typedef {"css" | "sass" | "js" | "jsx" | "html"} Language
 * @typedef {{ id: string, line: number, column: number }} Use
 */

/** @type {Record<string, Language>} */
export const languages = {
  ".css": "css", ".pcss": "css", ".scss": "sass", ".sass": "sass", ".less": "sass",
  ".js": "jsx", ".mjs": "js", ".cjs": "js", ".ts": "js", ".mts": "js", ".jsx": "jsx", ".tsx": "jsx",
  ".html": "html", ".htm": "html", ".vue": "html", ".svelte": "html", ".astro": "html",
};

/** @param {string} text */
const blank = (text) => text.replace(/[^\r\n]/g, " ");

/**
 * Blanks comments, and strings too when `strings` is set. `slashes` allows comments that start with //.
 * @param {string} text @param {{ slashes: boolean, strings: boolean, script: boolean }} options
 */
function strip(text, { slashes, strings, script }) {
  let out = "";
  let index = 0;
  /** Open `${` of templates: the number of braces inside each. @type {number[]} */
  const templates = [];
  const take = (/** @type {number} */ end, /** @type {boolean} */ hide) => {
    const part = text.slice(index, end);
    out += hide ? blank(part) : part;
    index = end;
  };
  const template = () => {
    let end = index + 1;
    while (end < text.length && text[end] !== "`" && !(text[end] === "$" && text[end + 1] === "{")) end += text[end] === "\\" ? 2 : 1;
    if (text[end] === "$") templates.push(0);
    take(Math.min(text.length, end + (text[end] === "$" ? 2 : 1)), strings);
  };
  while (index < text.length) {
    const rest = text.slice(index, index + 2);
    const char = rest[0] ?? "";
    const depth = templates.length - 1;
    if (rest === "/*") {
      const end = text.indexOf("*/", index + 2);
      take(end < 0 ? text.length : end + 2, true);
    } else if (rest === "//" && slashes && text[index - 1] !== ":") {
      const end = text.indexOf("\n", index);
      take(end < 0 ? text.length : end, true);
    } else if (char === '"' || char === "'") {
      // A string ends at the line end at the latest, so an apostrophe in JSX text costs one line and not the file.
      let end = index + 1;
      while (end < text.length && text[end] !== char && text[end] !== "\n") end += text[end] === "\\" ? 2 : 1;
      take(Math.min(text.length, text[end] === char ? end + 1 : end), strings);
    } else if (script && char === "`") template();
    else if (script && char === "/" && /(?:^|[(,=:[!&|?{};+]|\breturn)\s*$/.test(text.slice(Math.max(0, index - 20), index))) {
      const match = /^\/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\//.exec(text.slice(index, index + 2000));
      take(index + (match ? match[0].length : 1), match !== null);
    } else if (script && depth >= 0 && char === "}" && templates[depth] === 0) {
      templates.pop();
      template();
    } else {
      if (depth >= 0 && char === "{") templates[depth] = (templates[depth] ?? 0) + 1;
      if (depth >= 0 && char === "}") templates[depth] = (templates[depth] ?? 0) - 1;
      take(index + 1, false);
    }
  }
  return out;
}

/** The index of the brace that closes the one at `open`. @param {string} text @param {number} open */
function closing(text, open) {
  let depth = 0;
  for (let index = open; index < text.length; index++) {
    if (text[index] === "{") depth++;
    else if (text[index] === "}" && --depth === 0) return index;
  }
  return text.length;
}

/**
 * A style rule inside `@supports (…)` has its fallback outside. It only covers the features the condition names.
 * @param {string} code @returns {{ code: string, guarded: (id: string, at: number) => boolean }}
 */
function readSupports(code) {
  /** @type {{ ids: Set<string>, start: number, end: number }[]} */
  const blocks = [];
  const without = code.replace(/@supports\b([^{;]*)\{/g, (match, condition, start) => {
    const ids = new Set(patterns.filter((item) => item.in === "css" && condition.search(item.find) >= 0).map((item) => item.id));
    if (!/\bnot\b|\bor\b/.test(condition)) blocks.push({ ids, start, end: closing(code, start + match.length - 1) });
    return blank(match.slice(0, -1)) + "{";
  });
  return { code: without, guarded: (id, at) => blocks.some((block) => block.ids.has(id) && at > block.start && at < block.end) };
}

/**
 * Where the code first tests for a feature: `"name" in owner`, `typeof name` or the name without a call. -1 when it never does.
 * @param {string} code @param {string} test
 */
function firstTest(code, test) {
  const [name = "", owner = ""] = test.split(".").reverse();
  const before = owner ? `\\b${owner}\\.` : "(?:\\.|\\btypeof\\s+)";
  return code.search(new RegExp(`["']${name}["']\\s+in\\b|${before}${name}\\b(?!\\s*\\()(?!["'])`));
}

/** @param {string} text @param {Language} language @returns {Use[]} */
export function scan(text, language) {
  /** @type {{ id: string, at: number }[]} */
  const found = [];
  /** @param {string} code @param {"css" | "html" | "js"} kind @param {(id: string, at: number) => boolean} skip @param {{ sass?: boolean, named?: string }} [options] */
  const match = (code, kind, skip, { sass = false, named = "" } = {}) => {
    for (const { id, in: where, find, test, plainCss } of patterns) {
      if (where !== kind || (plainCss && sass)) continue;
      // A call is fine when the code before it tests for the same API.
      const uses = [...code.matchAll(find)];
      const tested = test && uses.length > 0 ? firstTest(named, test) : -1;
      for (const { index } of uses) {
        if ((tested < 0 || index < tested) && !skip(id, index)) found.push({ id, at: index });
      }
    }
  };
  const css = (/** @type {string} */ part, sass = false) => {
    const { code, guarded } = readSupports(strip(part, { slashes: sass, strings: true, script: false }));
    match(code, "css", guarded, { sass });
  };
  const js = (/** @type {string} */ part, jsx = false) => {
    const named = strip(part, { slashes: true, strings: false, script: true });
    const code = strip(part, { slashes: true, strings: true, script: true });
    match(code, "js", () => false, { named });
    if (jsx) match(code.replaceAll("=>", "  "), "html", () => false);
  };
  if (language === "css" || language === "sass") css(text, language === "sass");
  else if (language === "js" || language === "jsx") js(text, language === "jsx");
  else {
    let markup = text.replace(/<!--[\s\S]*?-->/g, blank);
    /** Keeps only one part of the file, so that all positions stay right. @param {number} start @param {string} part */
    const only = (start, part) => blank(text.slice(0, start)) + part;
    const frontmatter = /^---\r?\n[\s\S]*?\n---/.exec(markup)?.[0] ?? "";
    if (frontmatter) js(frontmatter);
    markup = blank(frontmatter) + markup.slice(frontmatter.length);
    markup = markup.replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(?=<\/\2\s*>)/gi, (_all, open, tag, body, at) => {
      if (tag.toLowerCase() === "style") css(only(at + open.length, body), /\blang=["'](?:scss|sass|less)/i.test(open));
      else if (!/\btype=["'](?!module|text\/javascript)/i.test(open)) js(only(at + open.length, body));
      return open + blank(body);
    });
    for (const inline of markup.matchAll(/(\sstyle=)(?:"([^"]*)"|'([^']*)')/g)) {
      css(only(inline.index + (inline[1] ?? "").length, `{${inline[2] ?? inline[3]}}`));
    }
    match(markup.replace(/=\s*(?:"[^"]*"|'[^']*')/g, (value) => "=" + blank(value.slice(1))), "html", () => false);
  }
  let line = 1;
  let start = 0;
  return found
    .sort((a, b) => a.at - b.at)
    .map(({ id, at }) => {
      for (let end = text.indexOf("\n", start); end >= 0 && end < at; end = text.indexOf("\n", start)) {
        line++;
        start = end + 1;
      }
      return { id, line, column: at - start + 1 };
    });
}

/**
 * Feature ids in `baseline-ok: id, id` comments, by line. A comment counts for its own line and the next one,
 * and for the whole block when the next line opens one.
 * @param {string} text
 */
export function accepted(text) {
  /** @type {Map<number, string[]>} */
  const byLine = new Map();
  const lines = text.split("\n");
  for (const [index, line] of lines.entries()) {
    const ids = /(?:\/\*|\/\/|<!--)\s*baseline-ok:\s*([a-z0-9-]+(?:\s*,\s*[a-z0-9-]+)*)/.exec(line)?.[1]?.split(/\s*,\s*/);
    if (!ids) continue;
    let last = index + 1;
    if (/\{\s*$/.test(lines[last] ?? "")) {
      const rest = lines.slice(last).join("\n");
      last += rest.slice(0, closing(rest, rest.indexOf("{"))).split("\n").length - 1;
    }
    for (let at = index; at <= last; at++) byLine.set(at + 1, [...(byLine.get(at + 1) ?? []), ...ids]);
  }
  return byLine;
}
