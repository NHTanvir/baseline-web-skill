---
id: card-subgrid
keywords: [subgrid, card grid, align, equal height, rows, pricing table, footer]
features: [subgrid]
---
# Line up the parts of cards

With `subgrid` the title, text and button of each card share the rows of the outer grid, so they line up even when one title is longer.

## Pattern

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1.5rem;
}
.card {
  display: grid;
  grid-row: span 3; /* title, text, button */
  grid-template-rows: auto 1fr auto;
  grid-template-rows: subgrid;
  gap: 0.75rem;
}
```

## Fallback

- `subgrid`: Keep the line `grid-template-rows: auto 1fr auto` before the one with `subgrid`. The button then stays at the bottom, only the titles do not line up.

## Avoid

- Do not forget the `span`. Its number must be the number of direct children of the card.
- Do not set fixed heights to line things up. They break with longer text and larger fonts.
- Do not change the reading order with `order` to get a nicer grid.

## Source

- [Subgrid](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Subgrid)
