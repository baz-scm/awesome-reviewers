---
title: Prefer explicit, self-contained code
description: Write code that is self-contained and explicit about its behavior rather
  than relying on deferred reassignment, implicit mutation, or convoluted negated
  conditionals.
repository: facebook/react#probe
label: Code Style
language: TypeScript
comments_count: 3
repository_stars: 251678
---

Write code that is self-contained and explicit about its behavior rather than relying on deferred reassignment, implicit mutation, or convoluted negated conditionals.

- Avoid the "placeholder then reassign later" pattern (e.g., initializing an object to `{}` and patching it in a separate step). Prefer defining the value in place, using accessors (e.g., a `get` property) when a self-reference is needed, so the definition stays local and easy to follow.
- Structure related conditionals to express intent directly. Instead of combining a flag with a negated sibling flag (`if (a && !b)`), prefer an `if/else if` chain that mirrors the mutually exclusive cases:
  ```ts
  if (config.validateX_exp) {
    // new behavior
  } else if (config.validateX) {
    // legacy behavior
  }
  ```
- When a function's purpose is to produce a value, prefer returning it over mutating a passed-in collection (out-parameter). If mutating an out-parameter is necessary, make this explicit through the function name, signature, or a comment so callers aren't surprised, e.g. prefer `getFnGlobalDeps(fn): Array<IdentifierId>` with the caller merging results, or clearly document that `deps` is written to in place.

Applying these practices keeps definitions local, avoids hidden side effects, and makes control flow and data flow easier to reason about during review.</description>
</invoke>
