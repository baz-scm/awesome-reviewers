---
title: Avoid hot-path allocations
description: 'In code that runs frequently (render/commit loops, event dispatch, serialization,
  string processing), minimize per-call allocations and keep object shapes stable
  so the JS engine can optimize effectively:'
repository: facebook/react#probe
label: Performance Optimization
language: JavaScript
comments_count: 11
repository_stars: 251678
---

In code that runs frequently (render/commit loops, event dispatch, serialization, string processing), minimize per-call allocations and keep object shapes stable so the JS engine can optimize effectively:

- Don't allocate a temporary object or array just to pass several values into a function or to collect intermediate results you're about to return/iterate once. Pass individual arguments, or inline the work on the call stack instead of building a throwaway collection (e.g. computing fragment-instance parents inline in the loop rather than materializing an array; passing `type`/`listener`/`options` as separate args instead of wrapping them in an object; constructing explicit objects instead of using `{...spread}` just to iterate).
- Initialize all object fields in the constructor/factory, even if the value is set later, and prefer `null` over `undefined` for "empty" fields — some engines treat `undefined` as "missing" for hidden-class purposes. Keep property insertion order identical across every place an object of that type is created (factor out a shared constructor/helper instead of duplicating object literals) so instances stay on the same hidden class. Prefer required fields with a default over optional (`?`) fields that get added later, since adding a property after creation forces a shape transition for every existing instance.
- Avoid allocating a new closure on every invocation when the same closure/callback can be hoisted to module scope and the few variables it needs bound or passed as arguments only on the branch that actually needs deferral (e.g. `const bound = fn.bind(null, chunk); promise.then(bound, bound)` instead of defining `fn` inline inside the conditional every time).
- Prefer built-in, engine-optimized APIs over hand-rolled loops that allocate per chunk/iteration (e.g. a module-level `TextDecoder` instead of chunking bytes through `String.fromCharCode.apply`).
- Keep monomorphic type/shape checks inlined at their call sites rather than factored into a separate helper when the surrounding code benefits from sharing the VM's hidden-class check; only extract a helper when the code path is cold or reuse clearly outweighs the inlining benefit.
- Add cheap early-exit checks (e.g. `if (list.length === 0) return -1;`) before doing heavier work in loops that are likely to run on empty collections.
- Avoid introducing new runtime branches/conditions or try/catch in hot code purely to support a rare environment; prefer feature-splitting into two code paths selected once, or dropping support for the unsupported case, rather than paying a per-call cost (and try/catch's deopt risk) everywhere.
- Treat any performance-motivated change as unverified until backed by a benchmark showing the claimed win and no regression elsewhere; land cross-cutting changes (e.g. ones affecting both arrays and objects) as isolated, benchmarked changes rather than bundling them with unrelated feature work.