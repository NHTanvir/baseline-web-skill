---
id: cancel-requests
keywords: [fetch, timeout, abort, cancel, signal, promise, deferred, race]
features: [abortsignal-timeout, abortsignal-any, promise-withresolvers]
---
# Stop a request after some time

`AbortSignal.timeout()` ends a request that takes too long. `AbortSignal.any()` joins it with a signal that the user controls.

## Pattern

```js
export async function load(url, userSignal) {
  const signal = AbortSignal.any([userSignal, AbortSignal.timeout(8000)]);
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.json();
}

export function nextClick(button) {
  const { promise, resolve } = Promise.withResolvers();
  button.addEventListener("click", resolve, { once: true });
  return promise;
}
```

## Fallback

- `abortsignal-timeout`: Make an `AbortController`, call `abort()` from `setTimeout` and clear the timer when the request is done.
- `abortsignal-any`: Use one `AbortController` and call its `abort()` from the timer and from the cancel button.
- `promise-withresolvers`: Write `let resolve; const promise = new Promise((done) => { resolve = done; });`.

## Avoid

- Do not show a timeout and a cancel by the user as the same error. A timeout throws `TimeoutError`, a cancel throws `AbortError`.
- Do not forget that `fetch` does not reject on status 404 or 500. Check `response.ok`.
- Do not repeat a request that changes data after a timeout, unless the server can tell that it is the same one.

## Source

- [AbortSignal.timeout()](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static)
- [AbortSignal.any()](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static)
- [Promise.withResolvers()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/withResolvers)
