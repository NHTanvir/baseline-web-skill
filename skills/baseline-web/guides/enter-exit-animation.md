---
id: enter-exit-animation
keywords: [animation, fade in, transition, display none, entry, exit, open close, popover animation]
features: [starting-style, transition-behavior]
---
# Animate an element in and out

`@starting-style` gives the first frame of an element that just appeared. `allow-discrete` keeps it visible until the exit transition is over.

## Pattern

```css
[popover] {
  opacity: 0;
  transition: opacity 0.15s;
  transition: opacity 0.15s, display 0.15s allow-discrete, overlay 0.15s allow-discrete;
}
[popover]:popover-open {
  opacity: 1;
  @starting-style { opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  [popover] { transition: none; }
}
```

## Fallback

- `starting-style`: Nothing to add: the element appears at once. If the fade is needed everywhere, use a `@keyframes` animation on the open state.
- `transition-behavior`: Keep the short `transition` line before the one with `allow-discrete`, as in the pattern. A browser without support uses the first one, and the element disappears at once.

## Avoid

- Do not put `@starting-style` before the rule of the open state. It has the same specificity, so it must come later or be nested at the end.
- Do not wait for `transitionend` to change data. It does not fire when nothing was animated.
- Do not delay content that the user asked for. Keep it under about 0.2 seconds.

## Source

- [@starting-style](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@starting-style)
- [transition-behavior](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transition-behavior)
