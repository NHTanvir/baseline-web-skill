// Which code uses which web feature. Patterns run on code without comments and strings, so they can stay simple.

/**
 * `plainCss` rows are skipped in Sass and Less, where the same text means something else.
 * `test` is the name a script checks before it uses the feature, as in `if (document.startViewTransition)`.
 * @typedef {{ id: string, in: "css" | "html" | "js", find: RegExp, plainCss?: boolean, test?: string }} Pattern
 */

/** A CSS declaration, also inside an @supports condition. @param {string} names */
const declaration = (names) => new RegExp(`(?<![\\w-])(?:${names})\\s*:`, "g");
/** An attribute of an HTML element (not of a component). @param {string} names @param {string} [tag] */
const attribute = (names, tag = "[a-z][\\w-]*") => new RegExp(`<${tag}\\b[^<>]*?\\s(?:${names})(?=[\\s=/>])`, "g");

/** @type {Pattern[]} */
export const patterns = [
  { id: "anchor-positioning", in: "css", find: /(?<![\w-])(?:anchor-name|position-anchor|position-area|position-try(?:-\w+)?)\s*:|(?<![\w-])anchor(?:-size)?\(/g },
  { id: "aspect-ratio", in: "css", find: declaration("aspect-ratio") },
  { id: "backdrop-filter", in: "css", find: declaration("backdrop-filter") },
  { id: "calc-size", in: "css", find: /(?<![\w-])calc-size\(/g },
  { id: "cascade-layers", in: "css", find: /@layer\b/g },
  { id: "color-mix", in: "css", find: /(?<![\w-])color-mix\(/g },
  { id: "container-queries", in: "css", find: /@container\b|(?<![\w-])container(?:-type|-name)?\s*:/g },
  { id: "container-scroll-state-queries", in: "css", find: /@container[^{]*\bscroll-state\(/g },
  { id: "container-style-queries", in: "css", find: /@container[^{]*\bstyle\(/g },
  { id: "content-visibility", in: "css", find: declaration("content-visibility") },
  { id: "contrast-color", in: "css", find: /(?<![\w-])contrast-color\(/g },
  { id: "corner-shape", in: "css", find: declaration("corner-shape") },
  { id: "cross-document-view-transitions", in: "css", find: /@view-transition\b/g },
  { id: "customizable-select", in: "css", find: /\bbase-select\b|::picker\(/g },
  { id: "details-content", in: "css", find: /::details-content\b/g },
  { id: "field-sizing", in: "css", find: declaration("field-sizing") },
  { id: "focus-visible", in: "css", find: /:focus-visible\b/g },
  { id: "grid-lanes", in: "css", find: /(?<![\w-])display\s*:[^;{}]*\bgrid-lanes\b/g },
  { id: "has", in: "css", find: /:has\(/g },
  { id: "if", in: "css", plainCss: true, find: /(?<![\w-])if\((?=\s*(?:style|media|supports)\()/g },
  { id: "individual-transforms", in: "css", find: /(?<=[;{]\s*)(?:translate|rotate|scale)\s*:/g },
  { id: "interpolate-size", in: "css", find: declaration("interpolate-size") },
  { id: "light-dark", in: "css", find: /(?<![\w-])light-dark\(/g },
  { id: "media-query-range-syntax", in: "css", find: /@media\b[^{;]*[<>]/g },
  { id: "nesting", in: "css", plainCss: true, find: /(?<=[;{}]\s*)&[^;{}]*\{/g },
  { id: "oklab", in: "css", find: /(?<![\w-])okl(?:ab|ch)\(/g },
  { id: "popover", in: "css", find: /:popover-open\b/g },
  { id: "registered-custom-properties", in: "css", find: /@property\b/g },
  { id: "relative-color", in: "css", find: /(?<![\w-])(?:rgb|hsl|hwb|lab|lch|oklab|oklch|color)a?\(\s*from\b/g },
  { id: "scope", in: "css", find: /@scope\b/g },
  { id: "scroll-driven-animations", in: "css", find: declaration("animation-timeline|animation-range(?:-start|-end)?|(?:scroll|view)-timeline(?:-name|-axis)?") },
  { id: "scrollbar-color", in: "css", find: declaration("scrollbar-color") },
  { id: "scrollbar-gutter", in: "css", find: declaration("scrollbar-gutter") },
  { id: "scrollbar-width", in: "css", find: declaration("scrollbar-width") },
  { id: "sibling-count", in: "css", find: /(?<![\w-])sibling-(?:count|index)\(/g },
  { id: "starting-style", in: "css", find: /@starting-style\b/g },
  { id: "subgrid", in: "css", find: /(?<![\w-])grid(?:-template(?:-rows|-columns)?)?\s*:[^;{}]*\bsubgrid\b/g },
  { id: "text-box", in: "css", find: declaration("text-box(?:-trim|-edge)?") },
  { id: "text-wrap-balance", in: "css", find: /(?<![\w-])text-wrap(?:-style)?\s*:[^;{}]*\bbalance\b/g },
  { id: "text-wrap-pretty", in: "css", find: /(?<![\w-])text-wrap(?:-style)?\s*:[^;{}]*\bpretty\b/g },
  { id: "transition-behavior", in: "css", find: /(?<![\w-])transition-behavior\s*:|(?<![\w-])transition\s*:[^;{}]*\ballow-discrete\b/g },
  { id: "user-pseudos", in: "css", find: /:user-(?:in)?valid\b/g },
  { id: "view-transition-class", in: "css", find: declaration("view-transition-class") },
  { id: "view-transitions", in: "css", find: /(?<![\w-])view-transition-name\s*:|::view-transition\b/g },
  { id: "viewport-unit-variants", in: "css", find: /(?<![\w-])[\d.]+[dsl]v(?:h|w|i|b|min|max)\b/g },

  { id: "customizable-select", in: "html", find: /<selectedcontent\b/g },
  { id: "details-name", in: "html", find: attribute("name", "details") },
  { id: "dialog", in: "html", find: /<dialog\b/g },
  { id: "dialog-closedby", in: "html", find: attribute("closedby|closedBy", "dialog") },
  { id: "fetch-priority", in: "html", find: attribute("fetchpriority|fetchPriority") },
  { id: "inert", in: "html", find: attribute("inert") },
  { id: "invoker-commands", in: "html", find: attribute("commandfor|commandFor", "button") },
  { id: "loading-lazy", in: "html", find: attribute("loading", "(?:img|iframe)") },
  { id: "popover", in: "html", find: attribute("popover|popovertarget|popoverTarget") },
  { id: "search", in: "html", find: /<search\b/g },

  { id: "abortsignal-any", in: "js", test: "AbortSignal.any", find: /\bAbortSignal\.any\(/g },
  { id: "abortsignal-timeout", in: "js", test: "AbortSignal.timeout", find: /\bAbortSignal\.timeout\(/g },
  { id: "array-by-copy", in: "js", test: "toSorted", find: /\.(?:toSorted|toReversed|toSpliced)\(/g },
  { id: "array-fromasync", in: "js", test: "Array.fromAsync", find: /\bArray\.fromAsync\(/g },
  { id: "array-group", in: "js", test: "groupBy", find: /\b(?:Object|Map)\.groupBy\(/g },
  { id: "compression-streams", in: "js", test: "CompressionStream", find: /\bnew (?:C|Dec)ompressionStream\(/g },
  { id: "dialog", in: "js", test: "showModal", find: /\.showModal\(/g },
  { id: "explicit-resource-management", in: "js", find: /(?<![\w$.])using\s+[\w$]+\s*=(?!=)/g },
  { id: "intl-duration-format", in: "js", test: "Intl.DurationFormat", find: /\bIntl\.DurationFormat\(/g },
  { id: "intl-segmenter", in: "js", test: "Intl.Segmenter", find: /\bIntl\.Segmenter\(/g },
  { id: "popover", in: "js", test: "showPopover", find: /\.(?:show|hide|toggle)Popover\(/g },
  { id: "promise-try", in: "js", test: "Promise.try", find: /\bPromise\.try\(/g },
  { id: "promise-withresolvers", in: "js", test: "Promise.withResolvers", find: /\bPromise\.withResolvers\(/g },
  { id: "regexp-escape", in: "js", test: "RegExp.escape", find: /\bRegExp\.escape\(/g },
  { id: "scheduler", in: "js", test: "scheduler", find: /\bscheduler\.(?:yield|postTask)\(/g },
  { id: "set-methods", in: "js", test: "isSubsetOf", find: /\.(?:isSubsetOf|isSupersetOf|isDisjointFrom|symmetricDifference)\(/g },
  { id: "structured-clone", in: "js", test: "structuredClone", find: /(?<![\w$.])structuredClone\(/g },
  { id: "temporal", in: "js", test: "Temporal", find: /\bTemporal\.(?:Now|Instant|Duration|ZonedDateTime|Plain\w+)\b/g },
  { id: "uint8array-base64-hex", in: "js", test: "Uint8Array.fromBase64", find: /\bUint8Array\.from(?:Base64|Hex)\(/g },
  { id: "urlpattern", in: "js", test: "URLPattern", find: /\bnew URLPattern\(/g },
  { id: "view-transitions", in: "js", test: "startViewTransition", find: /\.startViewTransition\(/g },
];
