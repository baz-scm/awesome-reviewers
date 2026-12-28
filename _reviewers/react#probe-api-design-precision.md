---
title: API design precision
description: When designing public or shared APIs (function signatures, option objects,
  serialized keys, constants), verify every detail against the authoritative spec
  or platform behavior, and shape the interface for clarity and future evolution rather
  than convenience today.
repository: facebook/react#probe
label: API
language: JavaScript
comments_count: 6
repository_stars: 251678
---

When designing public or shared APIs (function signatures, option objects, serialized keys, constants), verify every detail against the authoritative spec or platform behavior, and shape the interface for clarity and future evolution rather than convenience today.

- Match underlying platform/spec semantics exactly. Don't invent behavior that "seems right" — check the spec. For example, event listener identity per the DOM spec is keyed on `(type, callback, capture)` only; `passive`/`once` must not be part of any identity/dedupe key. Likewise, `rel="preload"` for stylesheets must use `as="style"`, not `"stylesheet"` — verify exact enum/string values against MDN/spec before shipping.
- Prefer self-describing, extensible parameter shapes over positional booleans/numbers, especially for anything that may be consumed generically (e.g. tool/plugin schemas expect `{name, args}` objects). When a function already has one optional flag and may gain more, use an options bag: `getComponentByUid(uid, {includeHooks})` instead of stacking positional args.
- Make public/shared type fields optional by default unless they are guaranteed in every call site, so new call sites or future variants don't force a breaking change. If a field like `Link` in a `HeadersDescriptor` might not always be present, declare it as `Link?: string` from the start.
- Choose option names that precisely communicate the guarantee being made. A `headersLengthHint` that only approximates a target size should not be named `maxHeadersLength`, which implies a hard ceiling; if behavior is best-effort, say so in the name and document why (e.g. it's measured in code units, not bytes, so actual byte length can vary).
- Avoid baking in assumptions about internal/opaque data shapes across module boundaries. If an opaque type (e.g. `ClientReferenceMetadata`) is indexed positionally (`[1]` for chunks) only because every current implementation happens to return that shape, add an explicit accessor/hook instead (e.g. a host-config method to get the chunks) so the contract is enforced by the type system, not by convention.
- Audit cross-environment/browser API usage (e.g. DevTools extension APIs) against real compatibility tables, not just copy-pasted feature checks from similar code, and leave defensive checks in place for environments you don't currently support but may in the future.