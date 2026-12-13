---
id: dark-mode
keywords: [dark mode, theme, color scheme, light-dark, prefers, toggle theme]
features: [color-scheme, light-dark, prefers-color-scheme]
---
# Light and dark colours

`color-scheme` switches form controls and scrollbars as well. `light-dark()` then keeps both colours in one line.

## Pattern

```css
:root {
  color-scheme: light dark;
  --text: light-dark(#101828, #f2f4f7);
  --page: light-dark(#ffffff, #101828);
}
:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"] { color-scheme: dark; }
body { color: var(--text); background: var(--page); }
```

## Fallback

- `light-dark`: Set the light values on `:root` and the dark ones inside `@media (prefers-color-scheme: dark)`. Do not add `light-dark()` after them: a custom property accepts any text, so the fallback value would be lost.
- `color-scheme`: The page still works. Only form controls and scrollbars stay light.
- `prefers-color-scheme`: Use the light theme.

## Avoid

- Do not turn colours around with `filter: invert()`. Photos and shadows look wrong.
- Do not forget the contrast check in both themes.
- Do not load the saved theme after the first paint. Set `data-theme` in a small script in the head.

## Source

- [light-dark()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark)
- [color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/color-scheme)
