---
id: form-validation
keywords: [form, input, validation, invalid, error message, required, email]
features: [user-pseudos]
---
# Form errors after the user typed

`:invalid` matches an empty required field before anybody touched it. `:user-invalid` waits until the user changed the field or tried to send the form.

## Pattern

```html
<label for="email">Work email</label>
<input id="email" name="email" type="email" required autocomplete="email" aria-describedby="email-hint">
<p id="email-hint">For example name@company.example</p>
<style>
  input:user-invalid { border-color: #b42318; }
  input:user-invalid + p { color: #b42318; }
</style>
```

## Fallback

- `user-pseudos`: Add a class such as `touched` to the field on `blur` and style `.touched:invalid`. Put both selectors in separate rules, because one unknown selector drops the whole rule.

## Avoid

- Do not show an error only by colour. Add text that says how to fix it.
- Do not block the send button while the form is invalid. Let the user press it and show what is missing.
- Do not trust the browser check. Validate on the server too.

## Source

- [:user-invalid](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:user-invalid)
- [Constraint validation](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation)
