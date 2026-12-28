---
title: Hook dependencies and setState timing
description: 'Hooks that take dependency arrays (useEffect, useMemo, useCallback)
  must list dependencies that are both complete and minimal: include every reactive
  value the hook body actually reads, but don''t duplicate a sub-property dependency
  (e.g. `local.id`) when a broader value (`local`) is already listed and no sibling
  sub-properties are used — this avoids noisy,...'
repository: facebook/react#probe
label: React
language: TypeScript
comments_count: 5
repository_stars: 251678
---

Hooks that take dependency arrays (useEffect, useMemo, useCallback) must list dependencies that are both complete and minimal: include every reactive value the hook body actually reads, but don't duplicate a sub-property dependency (e.g. `local.id`) when a broader value (`local`) is already listed and no sibling sub-properties are used — this avoids noisy, redundant dependency lists while still catching missing values. When a hook genuinely needs to reference itself (e.g. a `useCallback` with an empty dependency array implementing a recursive animation loop via a ref or context variable), recognize this as an intentional self-reference pattern rather than a memoization bug.

Be deliberate about when state updates are triggered relative to the render/effect lifecycle:
- Never call `setState` unconditionally during render — it triggers another render and can cause an infinite loop. If a primitive, non-reactive value is being set, this may be safe, but treat any reactive value with suspicion.
- Inside `useEffect`, watch for indirect `setState` calls reached through nested/recursive function expressions or `useEffectEvent` callbacks called from inside the effect — these can defeat dependency/infinite-loop checks just as easily as a direct call.

When writing or reviewing custom hooks or effects, prefer patterns that make dependencies explicit and state updates traceable, for example:

```js
// Avoid: redundant dependency already covered by a broader one
useEffect(() => {
  doSomething(local.id);
}, [local, local.id]); // local.id is redundant; local already covers it

// Prefer:
useEffect(() => {
  doSomething(local.id);
}, [local]);

// Avoid: setState directly in render body
function Component() {
  const [count, setCount] = useState(0);
  setCount(count + 1); // triggers infinite re-render
  return <div>{count}</div>;
}
```

Apply this standard when writing lint rules, compiler validations, or application code involving hooks dependency arrays and state updates, to prevent stale closures, redundant dependencies, and render loops.