---
title: Semantic, consistent naming
description: Names for types, properties, function parameters, and functions should
  accurately reflect the concept they represent and stay consistent with related identifiers
  and API terminology across the codebase. Avoid carrying over legacy or copy-pasted
  names that no longer match their actual usage (e.g., renaming a `SecretsEngine`
  type to `Mount` once it's shared...
repository: hashicorp/vault#i27861q
label: Naming Conventions
language: TypeScript
comments_count: 4
repository_stars: 36605
---

Names for types, properties, function parameters, and functions should accurately reflect the concept they represent and stay consistent with related identifiers and API terminology across the codebase. Avoid carrying over legacy or copy-pasted names that no longer match their actual usage (e.g., renaming a `SecretsEngine` type to `Mount` once it's shared by both secret engines and auth methods, since the API treats both as mounts). When introducing a new term for a concept (e.g., `mountGroup` instead of `mountType`), propagate that name consistently through interface keys, function parameters, and function names (e.g., `filterEnginesByMountGroup` rather than `filterEnginesByMountType`) so the name doesn't mislead callers about what it filters on. Likewise, prefer matching upstream API response keys over internal-only aliases (e.g., drop a legacy `label` field in favor of the API's actual key name) to reduce translation overhead and confusion. Before merging, double check that renamed concepts are updated everywhere they appear—interfaces, function signatures, and doc comments—so the naming stays coherent end-to-end.

Example:
```ts
// Avoid: name doesn't match the concept being filtered
export function filterEnginesByMountType(mountGroup: 'auth' | 'secret', isEnterprise?: boolean) {}

// Prefer: function name matches the parameter/concept name
export function filterEnginesByMountGroup(mountGroup: 'auth' | 'secret', isEnterprise?: boolean) {}
```</description>
</invoke>
