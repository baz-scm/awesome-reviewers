---
title: Semantic, unambiguous naming
description: 'Choose identifiers that unambiguously convey what they represent and
  remain accurate as functionality evolves. Specifically: (1) prefix boolean variables/flags
  with verbs like `is`, `has`, or `enable` so their type and intent are obvious —
  e.g. rename `policy_document_template` (which sounds like it stores a template)
  to `enable_policy_document_templating`;...'
repository: hashicorp/vault#i27861q
label: Naming Conventions
language: Other
comments_count: 5
repository_stars: 36605
---

Choose identifiers that unambiguously convey what they represent and remain accurate as functionality evolves. Specifically: (1) prefix boolean variables/flags with verbs like `is`, `has`, or `enable` so their type and intent are obvious — e.g. rename `policy_document_template` (which sounds like it stores a template) to `enable_policy_document_templating`; (2) align property/variable names with the underlying data model or API response keys so the mapping is clear (e.g. match UI filter properties to the serialized response field names); (3) avoid vague names that could be confused with unrelated future logic — e.g. prefer `isNotProduction` over `showSecretsRecovery` if the flag's real purpose is about environment state, not just UI visibility; (4) keep naming patterns predictable and consistent across similar artifacts, such as anchor/link IDs (`shared-flag-field` instead of `shared-field`) so other identifiers of the same kind follow the same convention; and (5) in documentation/examples, use meaningful, realistic sample names (e.g. `software/eng/dev` instead of arbitrary placeholders) so readers immediately understand the intended usage. When naming anything, ask whether the name alone communicates its purpose, type, and relationship to other data without requiring the reader to inspect the implementation.