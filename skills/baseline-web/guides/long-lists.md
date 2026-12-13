---
id: long-lists
keywords: [performance, virtual list, long list, render, offscreen, feed]
features: [content-visibility]
---
# Long pages that stay fast

`content-visibility: auto` skips layout and painting for parts that are far outside the screen. The content stays in the page, so search and links still find it.

## Pattern

```css
.feed > article {
  content-visibility: auto;
  contain-intrinsic-size: auto 24rem;
}
```

## Fallback

- `content-visibility`: Nothing to add: the page looks the same and only renders more slowly. Show long lists in pages if it is too slow.

## Avoid

- Do not leave out `contain-intrinsic-size`. The scrollbar jumps, because skipped parts count as empty.
- Do not set it on what is visible at the start. It brings nothing there.
- Do not expect help with slow scripts or with too many elements in memory.

## Source

- [content-visibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility)
