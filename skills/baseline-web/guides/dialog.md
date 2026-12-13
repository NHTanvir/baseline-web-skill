---
id: dialog
keywords: [modal, confirm, lightbox, overlay, backdrop, focus trap, escape, light dismiss]
features: [dialog, dialog-closedby]
---
# Modal dialog

Use `<dialog>` with `showModal()` when the page must wait for an answer. The browser makes the rest of the page inert, closes the dialog with Escape and returns the focus.

## Pattern

```html
<button type="button" id="open">Delete project</button>
<dialog id="confirm" closedby="any" aria-labelledby="confirm-title">
  <h2 id="confirm-title">Delete this project?</h2>
  <form method="dialog">
    <button value="cancel">Keep it</button>
    <button value="delete">Delete</button>
  </form>
</dialog>
<script type="module">
  const dialog = document.querySelector("#confirm");
  document.querySelector("#open").addEventListener("click", () => dialog.showModal());
  dialog.addEventListener("close", () => console.log(dialog.returnValue));
</script>
```

## Fallback

- `dialog`: There is no small replacement. Show the question on its own page or inline on the same page.
- `dialog-closedby`: Browsers without it ignore the attribute, and Escape still works. If a click outside must close the dialog everywhere, listen for `click` on the dialog and compare the pointer position with `getBoundingClientRect()`.

## Avoid

- Do not open a modal with the `open` attribute or with `show()`: both leave the page behind it usable.
- Do not close on an outside click when the dialog holds unsaved input.
- Do not remove the cancel button because Escape works. Touch users have no Escape key.

## Source

- [dialog element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)
- [showModal()](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal)
