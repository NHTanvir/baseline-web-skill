---
id: group-and-sort
keywords: [array, group by, sort, immutable, copy, set, reduce, lodash]
features: [array-group, array-by-copy, set-methods]
---
# Group, sort and compare data

Small language features replace many helper libraries: grouping, sorting without changing the original list, and comparing sets.

## Pattern

```js
const byStatus = Object.groupBy(orders, (order) => order.status);
const newest = orders.toSorted((a, b) => b.date - a.date);
const canEdit = new Set(["read", "write"]).isSubsetOf(user.rights);
```

## Fallback

- `array-group`: Use a `for` loop that pushes into `groups[key] ??= []`, with `Object.create(null)` as the start value.
- `array-by-copy`: Write `[...orders].sort(compare)`.
- `set-methods`: Write `[...needed].every((item) => rights.has(item))`.

## Avoid

- Do not call methods of `Object.prototype` on the result of `Object.groupBy()`. It has no prototype.
- Do not call `sort()` on state or props. It changes the original list.
- Do not use an object as a key with `Object.groupBy()`. Use `Map.groupBy()`.

## Source

- [Object.groupBy()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/groupBy)
- [toSorted()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted)
- [Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)
