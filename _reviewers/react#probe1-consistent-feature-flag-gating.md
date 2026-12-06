---
title: Consistent feature flag gating
description: When gating code behind a feature flag, keep the flag check as its own
  top-level `if` statement with all dependent logic nested inside it, rather than
  combining the flag with other conditions in a single `&&` expression. This keeps
  the gate structure consistent with the rest of the codebase and ensures the flag
  can be correctly dead-code-eliminated during...
repository: facebook/react#probe1
label: Configurations
language: JavaScript
comments_count: 3
repository_stars: 252429
---

When gating code behind a feature flag, keep the flag check as its own top-level `if` statement with all dependent logic nested inside it, rather than combining the flag with other conditions in a single `&&` expression. This keeps the gate structure consistent with the rest of the codebase and ensures the flag can be correctly dead-code-eliminated during builds. For example, prefer:

```js
if (enableFragmentRefsTextNodes) {
  if (child.tag === HostText) {
    // ...
  }
}
```

over:

```js
if (enableFragmentRefsTextNodes && child.tag === HostText) {
  // ...
}
```

This pattern must also be applied consistently across all call sites that share the same gated behavior (e.g., dev-only guards around a shared function should wrap every call site, not just some), so that the flag's effect is uniform and predictable throughout the codebase.