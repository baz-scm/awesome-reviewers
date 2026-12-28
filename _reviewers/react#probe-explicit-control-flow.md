---
title: Explicit control flow
description: Favor explicit, linear control flow (switch statements, if/else branches)
  over abstractions that hide conditionals, such as `isSomething(...)` helper functions,
  boolean flag variables, or multi-line ternaries. These indirections make the code
  harder to follow and reason about, even if they reduce line count or branching slightly.
repository: facebook/react#probe
label: Code Style
language: JavaScript
comments_count: 3
repository_stars: 251678
---

Favor explicit, linear control flow (switch statements, if/else branches) over abstractions that hide conditionals, such as `isSomething(...)` helper functions, boolean flag variables, or multi-line ternaries. These indirections make the code harder to follow and reason about, even if they reduce line count or branching slightly.

When a case needs special handling, branch directly in the existing switch/if structure and call a dedicated function for that case (e.g. `pushStartHead` instead of checking `isPreambleInsertion(type)` deep inside a shared function). Likewise, prefer duplicating a small amount of code in each branch over introducing a flag that is set in one place and checked in another just to avoid repetition — the resulting code is easier to trace even if it's slightly longer.

For simple conditionals, use an `if` statement instead of a sprawling multi-line ternary; the ternary saves little and reads worse.

Example — avoid:
```js
function pushStartInstance(target, preamble, type, ...) {
  target = enableFloat && isPreambleInsertion(type) ? preamble : target;
  // generic switch continues using `target`
}
```
Prefer:
```js
switch (type) {
  case 'head':
    return pushStartHead(preamble ?? target, props, ...);
  case 'html':
    return pushStartHtml(preamble ?? target, props, ...);
  default:
    return pushStartGenericElement(target, type, props, ...);
}
```

This keeps the behavior for each case visible at the call site rather than buried behind a helper or flag check.</description>
</invoke>
