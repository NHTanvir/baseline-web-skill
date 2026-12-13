---
id: container-queries
keywords: [container, responsive component, card layout, media query, breakpoint, sidebar]
features: [container-queries]
---
# Component that adapts to its space

A media query knows the window. A container query knows the space that the component really has, so the same card works in a sidebar and in the main column.

## Pattern

```css
.card-slot { container: card / inline-size; }
.card { display: grid; gap: 1rem; }
@container card (min-width: 28rem) {
  .card { grid-template-columns: 10rem 1fr; }
}
```

## Fallback

- `container-queries`: Write the narrow layout as the default, outside the query. For older targets use `grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr))`, which adapts without a query.

## Avoid

- Do not set `container-type` on the element that you want to change. A container query styles what is inside the container.
- Do not use `container-type: size` without a fixed height. The box collapses.
- Do not replace page-level media queries. The frame of the page still depends on the window.

## Source

- [Container queries](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries)
