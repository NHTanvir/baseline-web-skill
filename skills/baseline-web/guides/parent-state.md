---
id: parent-state
keywords: [has, parent selector, state, checked, form field, conditional style]
features: [has]
---
# Style a parent by what is inside it

`:has()` picks an element by its content or by what follows it. It replaces small scripts that only add a class to a parent.

## Pattern

```css
.option { border: 1px solid #98a2b3; }
.option:has(input:checked) { border-color: #175cd3; }
.option:has(input:focus-visible) { outline: 2px solid #175cd3; outline-offset: 2px; }
```

## Fallback

- `has`: Set a class or a `data-` attribute on the parent, on the server or in the `change` event. Keep `:has()` in its own rule, because a browser that does not know it drops the whole rule.

## Avoid

- Do not use it to hide something that must stay hidden. Without support it is visible.
- Do not put a very broad selector in front, such as `body:has(...)` with many conditions, on a page that changes often.
- Do not nest `:has()` inside `:has()`. That is not allowed.

## Source

- [:has()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:has)
