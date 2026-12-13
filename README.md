# baseline-web-skill — offline modern web guidance skill that respects your Baseline browser target

[![CI](https://github.com/NHTanvir/baseline-web-skill/actions/workflows/ci.yml/badge.svg)](https://github.com/NHTanvir/baseline-web-skill/actions/workflows/ci.yml)
[![Node 22.18+](https://img.shields.io/badge/node-22.18%2B-3c873a)](https://nodejs.org/)
[![MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

22 short guides for modern HTML, CSS and browser JavaScript, each with a fallback, and a check that finds features your users' browsers cannot run yet. For people who let a coding agent write front-end code. Everything is inside the skill folder and works without a network.

## Install

```sh
npx skills add NHTanvir/baseline-web-skill
```

Or copy `skills/baseline-web/` into `.claude/skills/`. The scripts need Node 22.18 or newer and no packages.

In Claude Code it is also a plugin: `/plugin marketplace add NHTanvir/baseline-web-skill`, then `/plugin install baseline-web@baseline-web-skill`.

## Use

Ask your agent for front-end work as usual. The skill reads the browser target, finds a guide, and checks the changed files. You can run the same scripts yourself. This checks [examples/menu.css](examples/menu.css):

```console
$ node skills/baseline-web/scripts/check.mjs examples/menu.css
Target: Baseline widely available on 2026-12-13 (default)

examples/menu.css:2:3  anchor-positioning
  Newly available since 2026-12-08, widely available from 2029-06-08
  Fallback: Set `top` and `left` from `getBoundingClientRect()` of the button in the `toggle` event of the popover, and keep the CSS anchor rules inside `@supports (position-area: bottom)`.
  Guide: guides/popover-menu.md

examples/menu.css:7:3  anchor-positioning
  Newly available since 2026-12-08, widely available from 2029-06-08
  Fallback: Set `top` and `left` from `getBoundingClientRect()` of the button in the `toggle` event of the popover, and keep the CSS anchor rules inside `@supports (position-area: bottom)`.
  Guide: guides/popover-menu.md

1 file checked, 2 uses are above the target.
```

Find a guide:

```console
$ node skills/baseline-web/scripts/find.mjs "dropdown menu"
Target: Baseline widely available on 2026-12-13 (default)

popover-menu: Popover next to a button
  /app/skills/baseline-web/guides/popover-menu.md
  too new  popover  Newly available since 2025-01-27, widely available from 2027-07-27
  too new  anchor-positioning  Newly available since 2026-12-08, widely available from 2029-06-08
```

Ask for the status of any feature by its [web-features](https://github.com/web-platform-dx/web-features) id:

```console
$ node skills/baseline-web/scripts/target.mjs popover has text-wrap-pretty
Target: Baseline widely available on 2026-12-13 (default)
too new  popover  Newly available since 2025-01-27, widely available from 2027-07-27
ok       has  Widely available since 2026-06-19
too new  text-wrap-pretty  Limited availability: not in all core browsers
```

## Set the target

The nearest config wins, from the current folder up to the root of the repo. Without one the target is `widely`.

`.web-target.json`:

```json
{ "baseline": 2024, "allow": ["view-transitions"] }
```

| Value of `baseline` | A feature is fine when |
| --- | --- |
| `"widely"` | it has worked in all core browsers for 30 months |
| `"newly"` | it works in all core browsers today |
| a year such as `2024` | it worked in all core browsers at the end of that year |

`allow` lists feature ids that you accept anyway.

A Baseline query in browserslist works too, in `package.json` or `.browserslistrc`: `baseline widely available`, `baseline widely available on 2026-01-31`, `baseline newly available` or `baseline 2024`. Other queries are not resolved, and the output names them. With several environments, `production` is used.

## Options and exit codes

| Option | Scripts | Meaning |
| --- | --- | --- |
| `--target widely\|newly\|YEAR` | all | Use this target and ignore the config, also its `allow` list |
| `--date YYYY-MM-DD` | all | Use this day instead of today |
| `--json` | `check`, `target` | Print JSON |
| `--list` | `find` | Show all guides |

| Exit code | `check` | `target` | `find` |
| --- | --- | --- | --- |
| 0 | nothing above the target | all named features are in the target | a guide was found |
| 1 | findings | a named feature is too new | no guide matches |
| 2 | wrong use or unreadable file | wrong use | wrong use |

The check accepts a feature in three cases: CSS inside `@supports` with that feature in the condition, a script call after a test for the same API, and a comment such as `/* baseline-ok: text-wrap-pretty - only nicer line breaks */` on the same line or the line above.

## Questions

### What is Baseline widely available?

Baseline is a label for web features that work in the core browsers: Chrome, Edge, Firefox and Safari. A feature is "newly available" on the day the last of them supports it, and "widely available" 30 months later. [MDN explains it in detail](https://developer.mozilla.org/en-US/docs/Glossary/Baseline/Compatibility).

### Is CSS anchor positioning safe to use in production?

In the data of this version it is newly available since 2026-12-08, so many people still have a browser without it. Use it inside `@supports (position-area: bottom)` and keep a default place for the menu. The guide [popover-menu](skills/baseline-web/guides/popover-menu.md) shows both.

### How do I make my AI agent respect browserslist?

Put a Baseline query into your browserslist, for example `baseline widely available`, and install this skill. The scripts read the query and mark every feature as `ok` or `too new`. Queries such as `> 0.5%` are not understood.

### How do I check my CSS for features that are too new?

Run `check.mjs` with files or folders. It reads CSS, Sass, Less, HTML, JavaScript, TypeScript, JSX, Vue, Svelte and Astro files, and exits with 1 when something is above the target, so it also works in CI.

## When to use something else

[modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) has far more guides, is written by browser makers and also scans for outdated patterns. Use it when you want the widest set of advice. Use this skill when you want a small, pinned set that works offline and knows your browser target.

## Limits

- The check looks for text patterns, about 75 of them. It does not parse the code fully, and it does not see styles or names that are built at run time, such as CSS in template strings.
- It knows the core browsers of Baseline only. Old devices, in-app browsers and screen readers are not covered.
- Some features have no guide yet. The check then gives a general hint.
- The feature data is a snapshot of web-features 3.50.0. Newly and widely available are computed for today, but a feature that changed after the snapshot shows its old status.
- The fallbacks were checked against the documentation, not in old browsers.
- Tested on Linux. Not tested on Windows or macOS, or with an agent other than through the commands above.

## Contributing

```sh
npm ci --ignore-scripts
npm run check     # types, data up to date, tests
npm run refresh   # writes data/features.json from the pinned web-features version
```

A guide has a pattern, one fallback line for each feature, what to avoid, and a source. The tests compare guides, patterns and data.

## License

[MIT](LICENSE) for the code and the guides. The feature data comes from web-features under Apache-2.0, see the [notice](skills/baseline-web/data/NOTICE.md).
