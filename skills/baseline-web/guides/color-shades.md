---
id: color-shades
keywords: [color, palette, hover colour, tint, oklch, color-mix, relative color, opacity]
features: [oklab, color-mix, relative-color]
---
# Shades from one colour

Make hover and border colours from one brand colour. `oklch()` keeps the perceived lightness even between hues, `color-mix()` blends two colours.

## Pattern

```css
.button {
  background: #175cd3;
  background: oklch(0.5 0.18 259);
}
.button:hover {
  background: #1349a9;
  background: color-mix(in oklab, #175cd3, black 20%);
}
.button-quiet {
  background: #eff5ff;
  background: rgb(from #175cd3 r g b / 0.08);
}
```

## Fallback

- `oklab`: Write the hex or `rgb()` value on the line before. A browser that does not know the second line keeps the first.
- `color-mix`: Write the mixed colour as a hex value on the line before.
- `relative-color`: Write the finished colour on the line before, or use `color-mix(in srgb, #175cd3 8%, transparent)`.

## Avoid

- Do not put the new syntax into a custom property and expect the line before it to help. Custom properties accept any text. Use `@supports` around them.
- Do not trust mixed colours without a contrast check.
- Do not build more shades than the design uses.

## Source

- [color-mix()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/color-mix)
- [oklch()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch)
- [Relative colours](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Colors/Using_relative_colors)
