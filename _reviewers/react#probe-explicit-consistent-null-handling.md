---
title: Explicit, consistent null handling
description: Treat absence-of-value as an explicit, deliberate part of the API rather
  than an implicit side effect of optional syntax. For internal functions, fields,
  and serialized data, prefer an explicit `null`/required parameter over optional
  (`?`) or `undefined` — optional params are fine for public-facing APIs where callers
  may legitimately omit a value, but...
repository: facebook/react#probe
label: Null Handling
language: JavaScript
comments_count: 12
repository_stars: 251678
---

Treat absence-of-value as an explicit, deliberate part of the API rather than an implicit side effect of optional syntax. For internal functions, fields, and serialized data, prefer an explicit `null`/required parameter over optional (`?`) or `undefined` — optional params are fine for public-facing APIs where callers may legitimately omit a value, but internal call sites should always pass something so absence is visible at the call site:

```js
// Internal helper: avoid
function logComponentRender(..., performanceId?: string) {}

// Prefer: absence must be explicit
function logComponentRender(..., performanceId: string | void) {}
```

Be careful not to let `null` and `undefined` mix ambiguously (e.g. serialized/RSC fields where `undefined` is not equivalent to an omitted key, or comparing against the wrong sentinel like `_debugEndTime === null` when the field is actually `undefined`). Pick one sentinel for "no value" per data shape and check consistently.

When checking for "no value," prefer the broader `== null` / `?.`/`??` pattern over a strict `=== null` check tied to assumptions about the exact type, since it safely covers both `null` and `undefined` and reads more clearly ("if there's no value" vs "if value is not null"):

```js
if (div == null) { ... } // preferred over `if (div === null)`
```

However, do not use defensive null checks (optional chaining, `?.`, silent early-returns, `any`-casts) to paper over cases that the type system already guarantees cannot be null/undefined — this hides real bugs. In those cases, let the code crash/throw so the invariant violation surfaces and can be fixed, rather than silently producing a possibly-incorrect result:

```js
// Avoid silently tolerating an impossible case:
if (prevHook?.subHooks?.length > 0 && nextHook?.subHooks?.length > 0) { ... }

// Prefer trusting the type and failing loudly if it's ever violated:
if (prevHook.subHooks.length > 0 && nextHook.subHooks.length > 0) { ... }
```

Finally, when a null/undefined check happens because an external or host API might not provide what you expect (e.g. `navigator`, DOM node types, host environment differences), check the actual type or guard the API's existence rather than assuming shape, and when intentionally violating a type (e.g. resetting a required field to `null` during teardown), mark it with `$FlowFixMe` instead of an unchecked `any`-cast so the type hole is visible and trackable.