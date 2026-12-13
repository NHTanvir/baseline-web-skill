---
id: page-transitions
keywords: [view transition, route change, page animation, cross fade, morph, spa, navigation]
features: [view-transitions, cross-document-view-transitions]
---
# Transition between two views

A view transition takes a picture of the old state, changes the page and animates to the new state. It works for a change inside one document and for a move between two pages of the same origin.

## Pattern

```js
export function show(update) {
  if (!document.startViewTransition) return update();
  return document.startViewTransition(update);
}
```

```css
/* On both pages, for normal links of the same origin. */
@view-transition { navigation: auto; }
.product-photo { view-transition-name: product-photo; }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
}
```

## Fallback

- `view-transitions`: Test for `document.startViewTransition` and run the update directly when it is missing. The CSS part is ignored by other browsers.
- `cross-document-view-transitions`: Nothing to add: the next page loads without an animation.

## Avoid

- Do not give the same `view-transition-name` to two visible elements. The transition is then skipped.
- Do not do slow work inside the callback. The page is frozen until it is done.
- Do not animate every navigation. Use it where it shows how two views belong together.

## Source

- [View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API)
- [@view-transition](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@view-transition)
