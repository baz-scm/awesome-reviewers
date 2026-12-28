---
title: Semantically accurate naming
description: Choose identifiers (variables, functions, types) that precisely describe
  what the thing actually is or does, rather than borrowing terminology from a superficially
  similar but conceptually different concept, or implying behavior the implementation
  doesn't have. For example, renaming `FragmentInstancePseudoElement` to `FragmentInstance`
  because it doesn't...
repository: facebook/react#probe
label: Naming Conventions
language: JavaScript
comments_count: 4
repository_stars: 251678
---

Choose identifiers (variables, functions, types) that precisely describe what the thing actually is or does, rather than borrowing terminology from a superficially similar but conceptually different concept, or implying behavior the implementation doesn't have. For example, renaming `FragmentInstancePseudoElement` to `FragmentInstance` because it doesn't represent a DOM "pseudo-element" the way `ViewTransitionPseudoElement` does, or renaming `scheduleMicrotask` to `scheduleWorkInCurrentTask` once its implementation stopped actually scheduling a microtask. Similarly, prefer function names that match how they're used/called — e.g. use `writeChunk` instead of `writeChunkAndReturn` at call sites that ignore the return value.

When naming is systematic (e.g. per-function options objects), follow a consistent, predictable pattern across the codebase, such as `${FunctionName}Options`, so names are discoverable and self-explanatory without extra context.

Keep in mind that even "internal" type and property names can become semi-public: external consumers (e.g. DefinitelyTyped maintainers, or inferred types) may need to reference them, and minifiers/advanced compilation can be affected by how properties are accessed. Because renaming them later can be a breaking change, think through naming carefully up front, and consider explicitly exporting a type if its name needs to be stable and public-facing.