---
title: Dataflow merge correctness
description: 'When implementing graph/dataflow-style algorithms that combine values
  from multiple sources (phi nodes, lattice joins, derivation/aliasing caches), make
  sure the merge/combine logic is complete and doesn''t silently drop information:'
repository: facebook/react#probe
label: Algorithms
language: TypeScript
comments_count: 4
repository_stars: 251678
---

When implementing graph/dataflow-style algorithms that combine values from multiple sources (phi nodes, lattice joins, derivation/aliasing caches), make sure the merge/combine logic is complete and doesn't silently drop information:

- Merging must union/join existing state with new state rather than overwriting it. For example, when an operand already has a derivation entry and a new instruction contributes additional type info, the two must be merged (e.g. via a `joinValue`-style function), not replaced.
- When extending a value lattice with a new kind (e.g. adding `ShallowMutable` alongside `Mutable`/`Immutable`), update every join/merge function (`mergeValueKinds`, etc.) to explicitly handle the new kind's interaction with all existing kinds, and add targeted tests (including branches/phis and cycles) that exercise the new combinations so regressions are caught by the invariant checks rather than silently passing.
- Use stable, uniquely-identifying keys for maps/caches used in these algorithms (e.g. an `Identifier` or `Place` object) rather than derived/optional fields like `loc.identifierName`, which may be absent or shared across unrelated entities and cause incorrect aliasing of distinct values.
- Watch for incidental quadratic behavior introduced by per-iteration allocations (e.g. constructing a new `Set` inside a loop just to filter); hoist or cache such structures outside the hot loop so the pass stays linear in the size of the IR.

Example of correct merge semantics instead of overwrite:
```ts
function joinValue(a: TypeOfValue, b: TypeOfValue): TypeOfValue {
  if (a === 'ignored') return b;
  if (b === 'ignored') return a;
  if (a === b) return a;
  return 'fromPropsAndState'; // combine rather than replace
}
```