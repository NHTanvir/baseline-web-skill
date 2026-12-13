---
id: image-loading
keywords: [image, lazy loading, layout shift, lcp, hero image, aspect ratio, performance]
features: [loading-lazy, fetch-priority, aspect-ratio]
---
# Images that load fast and do not jump

Tell the browser the size of every image, load what is below the fold late, and mark the one main image as important.

## Pattern

```html
<img src="/hero.avif" width="1280" height="720" fetchpriority="high" alt="The order list with two late orders">
<img src="/team.avif" width="640" height="480" loading="lazy" alt="The team in the workshop">
<style>
  img { max-width: 100%; height: auto; }
  .thumb { aspect-ratio: 4 / 3; object-fit: cover; width: 100%; }
</style>
```

## Fallback

- `loading-lazy`: Nothing to add: the images load at once.
- `fetch-priority`: Nothing to add: the browser picks the order itself.
- `aspect-ratio`: The `width` and `height` attributes reserve the space for most images. For a box without an image use `padding-top: 75%` on an inner element.

## Avoid

- Do not set `loading="lazy"` on the main image at the top. It loads later than it should.
- Do not mark more than one or two images as `high`. Then nothing is first.
- Do not leave out `width` and `height`. The text jumps when the image arrives.

## Source

- [img element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img)
- [aspect-ratio](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio)
