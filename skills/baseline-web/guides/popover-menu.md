---
id: popover-menu
keywords: [menu, dropdown, tooltip, popover, light dismiss, toggle, anchor, flyout]
features: [popover, anchor-positioning]
---
# Popover next to a button

Use a popover for small content that opens from a button and does not block the page. It is drawn above everything else, so `z-index` and `overflow: hidden` on parents do not matter.

## Pattern

```html
<button type="button" class="account" popovertarget="account-menu">Account</button>
<div id="account-menu" popover>
  <a href="/settings">Settings</a>
  <a href="/logout">Sign out</a>
</div>
<style>
  .account { anchor-name: --account; }
  #account-menu { margin: 0; }
  @supports (position-area: bottom) {
    #account-menu {
      position-anchor: --account;
      position-area: bottom span-right;
      position-try-fallbacks: flip-block;
    }
  }
</style>
```

## Fallback

- `popover`: Use a `<details>` element with the menu inside, or a button that toggles `hidden` and `aria-expanded`. Both need your own code to close on Escape and on an outside click.
- `anchor-positioning`: Set `top` and `left` from `getBoundingClientRect()` of the button in the `toggle` event of the popover, and keep the CSS anchor rules inside `@supports (position-area: bottom)`.

## Avoid

- Do not use `role="menu"` for a list of links. That role promises arrow-key navigation that you would have to write.
- Do not put anything in a popover that the user needs to finish the task. One click outside closes it.
- Do not use a popover for a question that must be answered. Use a modal dialog.

## Source

- [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)
- [CSS anchor positioning](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Anchor_positioning)
