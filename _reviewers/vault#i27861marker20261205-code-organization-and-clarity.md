---
title: Code organization and clarity
description: 'Structure code for maximum readability and future maintainability. Specifically:
  (1) In import statements, keep type imports separate from value/runtime imports
  (e.g., place `import type {...}` statements grouped apart from regular imports)
  so dependencies are easy to scan. (2) Avoid redundant syntax — for example, don''t
  wrap a `map()` call in an array...'
repository: hashicorp/vault#i27861marker20261205
label: Code Style
language: TypeScript
comments_count: 3
repository_stars: 36605
---

Structure code for maximum readability and future maintainability. Specifically: (1) In import statements, keep type imports separate from value/runtime imports (e.g., place `import type {...}` statements grouped apart from regular imports) so dependencies are easy to scan. (2) Avoid redundant syntax — for example, don't wrap a `map()` call in an array spread (`[...arr.map(...)]`) since `map` already returns a new array. (3) For functions taking multiple parameters, prefer a single destructured options object with named properties over a long list of positional arguments. This improves call-site readability and makes it easier to add new optional parameters later without breaking existing call sites, e.g.:

```ts
// Preferred
export function filterEnginesByMountType({
  mountGroup,
  isEnterprise = false,
}: {
  mountGroup: 'auth' | 'secret';
  isEnterprise?: boolean;
}) { ... }

// Avoid
export function filterEnginesByMountType(mountGroup: 'auth' | 'secret', isEnterprise?: boolean) { ... }
```

Applying these conventions consistently keeps modules easy to scan, reduces boilerplate, and makes function signatures self-documenting and extensible.