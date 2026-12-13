// What the scanner reports and, as important, what it leaves alone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { features } from "../skills/baseline-web/scripts/baseline.mjs";
import { patterns } from "../skills/baseline-web/scripts/patterns.mjs";
import { accepted, scan } from "../skills/baseline-web/scripts/scan.mjs";

/** @param {string} text @param {import("../skills/baseline-web/scripts/scan.mjs").Language} language */
const ids = (text, language) => [...new Set(scan(text, language).map((item) => item.id))].sort();

/** One line of code for every pattern. @type {Record<string, string[]>} */
const samples = {
  css: [
    "a { anchor-name: --a }", "a { aspect-ratio: 1 }", "a { backdrop-filter: blur(2px) }", "a { width: calc-size(auto, size) }", "@layer base;",
    "a { color: color-mix(in oklab, red, blue) }", "@container (width > 1px) {}", "@container scroll-state(stuck: top) {}", "@container style(--a: b) {}",
    "a { content-visibility: auto }", "a { color: contrast-color(red) }", "a { corner-shape: squircle }", "@view-transition { navigation: auto }",
    "a { appearance: base-select }", "details::details-content {}", "a { field-sizing: content }", "a:focus-visible {}", "a { display: grid-lanes }",
    "a:has(b) {}", "a { color: if(style(--a: b): red; else: blue) }", "a { scale: 2 }", ":root { interpolate-size: allow-keywords }", "a { color: light-dark(red, blue) }",
    "@media (400px <= width) {}", "a { &:hover { color: red } }", "a { color: oklch(0.5 0.1 20) }", "a:popover-open {}", "@property --a { syntax: '*'; inherits: false }",
    "a { color: rgb(from red r g b) }", "@scope (a) {}", "a { animation-timeline: view() }", "a { scrollbar-color: red blue }", "a { scrollbar-gutter: stable }",
    "a { scrollbar-width: thin }", "a { order: sibling-index() }", "@starting-style {}", "a { grid-template-rows: subgrid }", "a { text-box: trim-both cap alphabetic }",
    "a { text-wrap: balance }", "a { text-wrap-style: pretty }", "a { transition: display 1s allow-discrete }", "a:user-invalid {}", "a { view-transition-class: b }",
    "a { view-transition-name: b }", "a { height: 100dvh }",
  ],
  html: [
    "<selectedcontent>", "<details name=a>", "<dialog>", "<dialog closedby=any>", "<img fetchpriority=high>", "<main inert>", "<button commandfor=a>",
    "<iframe loading=lazy>", "<div popover>", "<search>",
  ],
  js: [
    "AbortSignal.any([a])", "AbortSignal.timeout(1)", "a.toSorted()", "Array.fromAsync(a)", "Map.groupBy(a, b)", "new DecompressionStream(a)", "a.showModal()",
    "{ using file = open(); }", "new Intl.DurationFormat()", "new Intl.Segmenter()", "a.togglePopover()", "Promise.try(a)", "Promise.withResolvers()", "RegExp.escape(a)",
    "scheduler.yield()", "a.isSubsetOf(b)", "structuredClone(a)", "Temporal.Now.instant()", "Uint8Array.fromHex(a)", "new URLPattern(a)", "document.startViewTransition(a)",
  ],
};

test("every pattern has a real feature id and finds its sample", () => {
  for (const pattern of patterns) {
    assert.ok(features.has(pattern.id), `${pattern.id} is not a web-features id`);
    assert.ok((samples[pattern.in] ?? []).some((code) => ids(code, pattern.in).includes(pattern.id)), `${pattern.in} ${pattern.id}: no sample is found`);
  }
});

test("the position points at the feature", () => {
  assert.deepEqual(scan("/* a */\na {\r\n  color: red; field-sizing: content;\n}", "css"), [{ id: "field-sizing", line: 3, column: 15 }]);
  assert.deepEqual(scan("<p>\n<style>\n  a:has(b) {}\n</style>", "html"), [{ id: "has", line: 3, column: 4 }]);
});

test("comments and strings are not code", () => {
  assert.deepEqual(ids(`/* anchor-name: --a; */ a::after { content: "light-dark(a, b) @scope" }`, "css"), []);
  assert.deepEqual(ids("// a { width: 100dvh }\na { b: url(//cdn.example/a.png) }", "sass"), []);
  assert.deepEqual(ids("// el.showPopover()\n/* Promise.try(a) */ const a = 'x.showModal()' + `y.toSorted()`;", "js"), []);
  assert.deepEqual(ids("<!-- <dialog> --><p title='<search> popover'>popover</p>", "html"), []);
});

test("code inside a template is still code", () => {
  assert.deepEqual(ids("const a = `x ${b.map((c) => { return `${c.toSorted()}`; })} .showModal( `; d.showPopover();", "js"), ["array-by-copy", "popover"]);
});

test("a quote in a regex or in JSX text does not hide the code after it", () => {
  assert.deepEqual(ids(`const a = b.replace(/["']/g, ""); c.showModal();`, "js"), ["dialog"]);
  assert.deepEqual(ids("const a = <p>Don't</p>;\nconst b = <div popover={kind}>x</div>;", "jsx"), ["popover"]);
});

test("names that only look alike are left alone", () => {
  assert.deepEqual(ids("a { --anchor-name: b; grid-template: a; text-wrap: nowrap; transition: scale 1s; width: 10vh } .scope {} @media (min-width: 1px) {}", "css"), []);
  assert.deepEqual(ids("navigation.navigate('Home'); z.union([a]); _.groupBy(a, b); moment.using; const using = 1;", "js"), []);
  assert.deepEqual(ids("const a = <Dialog popover={a}><Details name='b' /></Dialog>;", "jsx"), []);
  assert.deepEqual(ids("a { &:hover { b: if($c, 1, 2) } }", "sass"), []);
});

test("@supports covers the feature in its condition and nothing else", () => {
  assert.deepEqual(ids("@supports (anchor-name: --a) { a { anchor-name: --a; field-sizing: content } }", "css"), ["field-sizing"]);
  assert.deepEqual(ids("@supports selector(:has(a)) { b:has(a) { color: red } }", "css"), []);
  assert.deepEqual(ids("@supports not (field-sizing: content) { a { rows: 2 } } b { field-sizing: content }", "css"), ["field-sizing"]);
  assert.deepEqual(ids("@supports not (field-sizing: content) { a { field-sizing: content } }", "css"), ["field-sizing"]);
});

test("a call behind a feature test is accepted, a call before it is not", () => {
  assert.deepEqual(ids("if (!document.startViewTransition) return update();\ndocument.startViewTransition(update);", "js"), []);
  assert.deepEqual(ids(`if ("showPopover" in menu) menu.showPopover();`, "js"), []);
  assert.deepEqual(ids(`if (typeof Temporal !== "undefined") Temporal.Now.instant();`, "js"), []);
  assert.deepEqual(ids("document.startViewTransition(a); if (document.startViewTransition) {}", "js"), ["view-transitions"]);
  assert.deepEqual(ids("clearTimeout(this.timeout); AbortSignal.timeout(1);", "js"), ["abortsignal-timeout"]);
});

test("HTML files: style, script and style attributes are read in their own language", () => {
  const page = `<style>a { field-sizing: content }</style><script>b.showModal()</script><p style="height: 100dvh"></p><script type="application/json">{"a":"c.toSorted()"}</script>`;
  assert.deepEqual(ids(page, "html"), ["dialog", "field-sizing", "viewport-unit-variants"]);
  assert.deepEqual(ids("---\nconst a = b.toSorted();\n---\n<dialog></dialog>", "html"), ["array-by-copy", "dialog"]);
});

test("a baseline-ok comment covers its line, the next line and the block that starts there", () => {
  const lines = accepted("/* baseline-ok: has, scope - reason */\na:has(b) {\n  c: d;\n}\ne {}\nf // baseline-ok: popover\ng\nh");
  assert.deepEqual([1, 2, 3, 4, 5].map((line) => lines.get(line)), [["has", "scope"], ["has", "scope"], ["has", "scope"], ["has", "scope"], undefined]);
  assert.deepEqual([6, 7, 8].map((line) => lines.get(line)), [["popover"], ["popover"], undefined]);
});

test("unfinished code does not crash or hang", () => {
  for (const text of ["`", "`${", "/*", "'", "/", "@supports (a", "a {", "<style>", "<", "\\"]) {
    for (const language of /** @type {const} */ (["css", "sass", "js", "jsx", "html"])) assert.ok(Array.isArray(scan(text, language)));
  }
});
