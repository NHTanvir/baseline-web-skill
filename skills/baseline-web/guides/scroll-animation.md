---
id: scroll-animation
keywords: [scroll, parallax, reveal, progress bar, reading progress, timeline, in view]
features: [scroll-driven-animations]
---
# Animation driven by scrolling

`animation-timeline` ties an animation to the scroll position without a scroll listener. Put it inside `@supports`, so that the page is complete without it.

## Pattern

```css
.progress { display: none; }
@supports (animation-timeline: scroll()) {
  .progress {
    display: block;
    position: fixed;
    inset: 0 0 auto;
    block-size: 3px;
    background: currentColor;
    transform-origin: left;
    animation: grow linear;
    animation-timeline: scroll();
  }
}
@keyframes grow { from { transform: scaleX(0); } }
```

## Fallback

- `scroll-driven-animations`: Show the final state without motion. Keep all rules that hide or move content inside `@supports (animation-timeline: scroll())`, or the content may stay invisible.

## Avoid

- Do not write `animation-timeline` before the `animation` shorthand. The shorthand resets it.
- Do not hide text until it scrolls into view. Readers who jump or print miss it.
- Put large movement inside `@media (prefers-reduced-motion: no-preference)`.

## Source

- [animation-timeline](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline)
- [Scroll-driven animations](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations)
