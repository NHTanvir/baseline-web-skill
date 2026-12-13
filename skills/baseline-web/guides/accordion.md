---
id: accordion
keywords: [faq, collapse, expand, details, summary, disclosure, toggle section]
features: [details, details-name]
---
# Accordion and disclosure

Use `<details>` for a section that opens and closes. It works without JavaScript and with the keyboard. A shared `name` keeps only one section of the group open.

## Pattern

```html
<details name="shipping" open>
  <summary>When does my order leave?</summary>
  <p>On the same day when you order before 14:00.</p>
</details>
<details name="shipping">
  <summary>Can I change the address?</summary>
  <p>Yes, until the parcel is packed.</p>
</details>
```

## Fallback

- `details`: Show the content without hiding it.
- `details-name`: Nothing to add: without support every section opens and closes by itself. Use a `toggle` listener that closes the others only if one open section at a time is a real need.

## Avoid

- Do not put a heading next to `<summary>`. Put it inside, so that it stays in the outline of the page.
- Do not limit a group to one open section when people compare the answers.
- Do not put a link or button inside `<summary>`.

## Source

- [details element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details)
