---
id: animate-height
keywords: [height auto, expand, collapse, accordion animation, slide down, calc-size]
features: [interpolate-size, grid-animation]
---
# Animate to the height of the content

A transition needs two lengths and `auto` is not one. A grid row from `0fr` to `1fr` gives the same effect. `interpolate-size` is the shorter way where it exists.

## Pattern

```css
.panel {
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;
  transition: grid-template-rows 0.2s, visibility 0.2s;
}
.panel[data-open] {
  grid-template-rows: 1fr;
  visibility: visible;
}
.panel > div { overflow: hidden; min-block-size: 0; }
@media (prefers-reduced-motion: reduce) {
  .panel { transition: none; }
}
```

Where the target allows it:

```css
:root { interpolate-size: allow-keywords; }
.box { height: 0; overflow: clip; transition: height 0.2s; }
.box[data-open] { height: auto; }
```

## Fallback

- `interpolate-size`: Use the grid pattern above, or accept that the panel opens without motion.
- `grid-animation`: Open the panel without motion.

## Avoid

- Do not animate `max-height` to a large number. The speed is then wrong for every real height.
- Do not leave closed content reachable with Tab. `visibility: hidden` in the pattern takes care of it.
- Do not animate the height of long lists. Every frame lays out the page again.

## Source

- [interpolate-size](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/interpolate-size)
- [grid-template-rows](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/grid-template-rows)
