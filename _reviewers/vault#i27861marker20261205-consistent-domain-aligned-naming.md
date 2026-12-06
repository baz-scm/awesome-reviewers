---
title: Consistent domain-aligned naming
description: Choose identifier names that reflect the real domain/API concept they
  represent, and keep that terminology consistent everywhere it's used (interfaces,
  types, function names, and parameters). For example, if a shared interface key is
  named `mountGroup`, the function that filters by it should be `filterEnginesByMountGroup`,
  not `filterEnginesByMountType`,...
repository: hashicorp/vault#i27861marker20261205
label: Naming Conventions
language: TypeScript
comments_count: 6
repository_stars: 36605
---

Choose identifier names that reflect the real domain/API concept they represent, and keep that terminology consistent everywhere it's used (interfaces, types, function names, and parameters). For example, if a shared interface key is named `mountGroup`, the function that filters by it should be `filterEnginesByMountGroup`, not `filterEnginesByMountType`, and if two resources (secrets engines and auth methods) are really the same underlying concept, name the shared type after that concept (`Mount`) rather than one of its specific instances (`SecretsEngine`). Prefer matching API response keys directly (e.g. `mount_path`) over generic UI-only labels like `label` when the value is simply passed through.

For booleans, always prefix with `is` or `has` so the name reads logically (e.g. `isEnterprise` instead of `useEnterprise`), and when multiple similar flags exist, choose names that clearly differentiate their meaning rather than reusing vague terms — e.g. distinguish `isConfigurable` (has its own config page) from `isOnlyMountable`/`hasConfigurationOnly` (CLI-managed, UI only supports mount/config) instead of two flags that both start with "isConfig...". When in doubt, prefer the more descriptive name over the shorter one, and update all copy-pasted or derived names to match before merging.