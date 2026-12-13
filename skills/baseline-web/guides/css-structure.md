---
id: css-structure
keywords: [cascade, layer, specificity, important, nesting, scope, architecture, override]
features: [cascade-layers, nesting, scope]
---
# Keep CSS rules from fighting

Layers set the order of whole groups of rules, so a short selector in a later layer wins over a long one in an earlier layer. Nesting keeps the states next to the component.

## Pattern

```css
@layer reset, base, components, utilities;
@layer components {
  .button {
    background: #175cd3;
    &:hover { background: #1849a9; }
  }
}
@scope (.article) to (.embed) {
  a { text-decoration: underline; }
}
```

## Fallback

- `cascade-layers`: Let the build step flatten the layers, or order the files and keep all selectors at one class.
- `nesting`: Write the flat selectors `.button` and `.button:hover`, or let the build step do it.
- `scope`: Use a class on the elements themselves, such as `.article-link`. Do not leave `@scope` without support: all rules inside are dropped.

## Avoid

- Do not leave third-party CSS outside a layer while yours is in one. Rules outside any layer win.
- Do not use `!important` across layers without care. It reverses the order of the layers.
- Do not nest more than two levels deep.

## Source

- [@layer](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer)
- [CSS nesting](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Nesting)
- [@scope](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@scope)
