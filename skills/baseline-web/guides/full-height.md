---
id: full-height
keywords: [100vh, dvh, svh, viewport height, mobile, address bar, hero]
features: [viewport-unit-variants]
---
# Full height on phones

On phones `100vh` is the height without the address bar, so the bottom is cut off at first. `svh` is the small height that is always visible, `dvh` follows the bar.

## Pattern

```css
.hero {
  min-height: 100vh;
  min-height: 100svh;
}
.app-shell {
  height: 100vh;
  height: 100dvh;
}
```

## Fallback

- `viewport-unit-variants`: Keep the `vh` line before the new one, as in the pattern. Do not place the only button at the bottom edge.

## Avoid

- Do not use `dvh` for text or for a hero. The content moves while the bar slides away.
- Do not set `height` on content that can grow. Use `min-height`.
- Do not measure `window.innerHeight` in a script for this.

## Source

- [Viewport units](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length)
