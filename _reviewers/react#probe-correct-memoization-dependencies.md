---
title: Correct memoization dependencies
description: When writing memoized values with `useMemo`/`useCallback`, dependency
  arrays must be exhaustive but not redundant. Include every value actually read inside
  the callback (e.g. if you read `x.y.z`, depend on `x.y.z`, not just `x`) to avoid
  stale UI from missing updates. At the same time, avoid listing overlapping or unnecessary
  dependencies (e.g. both `x` and...
repository: facebook/react#probe
label: React
language: Markdown
comments_count: 3
repository_stars: 251678
---

When writing memoized values with `useMemo`/`useCallback`, dependency arrays must be exhaustive but not redundant. Include every value actually read inside the callback (e.g. if you read `x.y.z`, depend on `x.y.z`, not just `x`) to avoid stale UI from missing updates. At the same time, avoid listing overlapping or unnecessary dependencies (e.g. both `x` and `x.y`) since this forces recomputation more often than needed — prefer the most specific accessed path as the single dependency.

Equally important, make sure memoization scope boundaries match the actual semantic grouping of the code. Sub-expressions that are independently computable (such as arguments passed into helper/formatting calls) should get their own memoization scope rather than being silently folded into an unrelated outer scope, and conversely, expressions that are meant to be merged into a single logical unit (e.g. a tagged call plus its arguments) should actually be treated as one scope rather than split apart. When in doubt, write a test fixture showing the expected memoized output and verify that the dependency list and scope boundaries match what the code actually reads and computes:

```javascript
// Bad: missing dependency on nested path actually read
const result = useMemo(() => x.y.z, [x]);

// Bad: redundant/overlapping dependencies
const result = useMemo(() => x.y, [x, x.y]);

// Good: dependency matches the exact value read
const result = useMemo(() => x.y.z, [x.y.z]);
```