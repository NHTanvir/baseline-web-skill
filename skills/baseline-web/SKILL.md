---
name: baseline-web
description: Offline guides for modern HTML, CSS and browser JavaScript that respect the browsers a project supports. Use when building or changing front-end code such as dialogs, popovers, forms, layouts, animation, theming or page transitions, when the user asks if a web feature is safe to use or Baseline, or to check CSS, HTML and scripts for features that are too new.
---
# baseline-web

Everything here works without a network. `SKILL_DIR` is the folder of this file. Run the commands from the project folder, with Node 22.18 or newer.

## 1. Read the target once

```sh
node SKILL_DIR/scripts/target.mjs
```

The target says how new a feature may be without a fallback. It comes from `.web-target.json` or from a Baseline query in browserslist. Without one it is "widely available". Tell the user when the default is used, and do not write a target file unless they ask for it.

## 2. Find a guide before you write the code

```sh
node SKILL_DIR/scripts/find.mjs "light dismiss menu"
```

It prints up to three guides with their path and marks each feature as `ok` or `too new`. Read the best one only. `--list` shows all guides. For a feature without a guide, ask for its status by its web-features id:

```sh
node SKILL_DIR/scripts/target.mjs scope text-wrap-pretty
```

## 3. Write the code

- Every feature is `ok`: use the pattern of the guide and leave out the fallback.
- A feature is `too new`: use the pattern together with its line under "Fallback". Test that the task can still be finished without the feature.
- Fit names, sizes and colours to the project. The patterns are examples, not a style.

## 4. Check the files you changed

```sh
node SKILL_DIR/scripts/check.mjs --json src/menu.css src/menu.tsx
```

Exit code 0 means nothing is too new, 1 means there are findings, 2 means wrong use or an unreadable file. For each finding, do one of these:

1. Replace the feature with the fallback.
2. Put the CSS into `@supports` with that same feature in the condition, or test for the API before the call. The check then accepts it.
3. If the page works without the feature, accept it with a reason, on the same line or the line above:

```css
/* baseline-ok: text-wrap-pretty - only nicer line breaks */
p { text-wrap: pretty; }
```

Use the comment only after you made sure that the fallback is there. Never change the target of the project to get a clean result. The check reads text patterns: code that builds class names or styles at run time is not seen, and it knows about 75 patterns, not the whole platform.

The status data is a snapshot. Its version is in `data/features.json`.
