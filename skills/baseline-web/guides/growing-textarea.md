---
id: growing-textarea
keywords: [textarea, auto resize, autosize, grow, input width, comment box]
features: [field-sizing]
---
# Textarea that grows with its text

`field-sizing: content` makes a field as large as its content. Give it a minimum and a maximum, or a long text pushes the page down.

## Pattern

```css
textarea {
  field-sizing: content;
  min-block-size: 4lh;
  max-block-size: 16lh;
  inline-size: 100%;
}
```

## Fallback

- `field-sizing`: Nothing breaks: the field keeps its normal size and scrolls. Set `rows` to a useful number. If it must grow everywhere, set `style.height = "auto"` and then `style.height = scrollHeight + "px"` on `input`.

## Avoid

- Do not set a fixed `height` together with `field-sizing`. The height wins.
- Do not use `resize: none` unless the field really grows.
- Do not let the field grow without a limit.

## Source

- [field-sizing](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/field-sizing)
