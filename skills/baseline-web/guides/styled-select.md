---
id: styled-select
keywords: [select, dropdown, combobox, option, custom select, picker]
features: [customizable-select]
---
# Select with your own style

`appearance: base-select` lets CSS style the button and the list of a real `<select>`. Keyboard use, form data and labels keep working.

## Pattern

```html
<label for="plan">Plan</label>
<select id="plan" name="plan">
  <option value="team">Team</option>
  <option value="company">Company</option>
</select>
<style>
  select { font: inherit; padding: 0.5rem 0.75rem; border: 1px solid #667085; border-radius: 0.375rem; }
  select, ::picker(select) { appearance: base-select; }
  ::picker(select) { border: 1px solid #667085; border-radius: 0.5rem; padding: 0.25rem; }
</style>
```

## Fallback

- `customizable-select`: Keep it as an enhancement. Other browsers drop the unknown value and show the native list, so style only the closed `<select>` for them. Check that the form works with the native list.

## Avoid

- Do not rebuild a select from `div` elements to get a look. It loses type-ahead, form data and the native list on phones.
- Do not hide information in the styled options that the native list cannot show.
- Do not write `select` and `::picker(select)` in one rule that also holds the basic style. A browser that does not know the second selector drops the whole rule.

## Source

- [Customizable select](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Customizable_select)
