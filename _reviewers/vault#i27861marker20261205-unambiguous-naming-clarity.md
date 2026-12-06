---
title: Unambiguous naming clarity
description: Choose names that unambiguously convey what an identifier represents
  or controls, even if the name is a bit longer. For booleans and flags, name them
  so the action/intent is explicit (e.g., prefer `enable_policy_document_templating`
  over `policy_document_template`, which could be misread as holding the actual template)
  and avoid names that could be confused...
repository: hashicorp/vault#i27861marker20261205
label: Naming Conventions
language: Other
comments_count: 3
repository_stars: 36605
---

Choose names that unambiguously convey what an identifier represents or controls, even if the name is a bit longer. For booleans and flags, name them so the action/intent is explicit (e.g., prefer `enable_policy_document_templating` over `policy_document_template`, which could be misread as holding the actual template) and avoid names that could be confused with unrelated concepts (e.g., avoid `showSecretsRecovery` if it may later be conflated with production-state logic; use something precise like `isNotProduction` if that's the real condition). When introducing new identifiers such as anchor IDs, slugs, or keys, follow the existing naming pattern used elsewhere in the codebase so links and references stay predictable (e.g., use `shared-flag-field` instead of `shared-field` to match the established `shared-<type>-<name>` convention). In short: optimize names for clarity and consistency with existing conventions over brevity.