---
id: headline-wrapping
keywords: [headline, title, orphan, widow, balance, wrap, typography, line break]
features: [text-wrap-balance, text-wrap-pretty]
---
# Better line breaks in text

`balance` makes the lines of a headline about the same length. `pretty` asks for better breaks in running text, such as no single word on the last line.

## Pattern

```css
h1, h2, h3 { text-wrap: balance; }
p { text-wrap: pretty; max-inline-size: 65ch; }
```

## Fallback

- `text-wrap-balance`: Nothing to add: the text wraps as usual.
- `text-wrap-pretty`: Nothing to add: the text wraps as usual.

## Avoid

- Do not balance long text. Browsers stop after a few lines, because it is slow.
- Do not add `<br>` to force a break. It breaks at the wrong place on other widths.
- Do not expect a narrower box. The box keeps its width, only the lines change.

## Source

- [text-wrap](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-wrap)
