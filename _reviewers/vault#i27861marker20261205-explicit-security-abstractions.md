---
title: Explicit security abstractions
description: For authentication and authorization logic, prefer explicit, single-purpose
  implementations over generic, multi-purpose abstractions, and reuse existing vetted
  services instead of reimplementing security logic from scratch. Generic functions
  that accept broad, loosely-typed argument bags (e.g., a single `authenticate()`
  call handling many auth methods) make...
repository: hashicorp/vault#i27861marker20261205
label: Security
language: TypeScript
comments_count: 3
repository_stars: 36605
---

For authentication and authorization logic, prefer explicit, single-purpose implementations over generic, multi-purpose abstractions, and reuse existing vetted services instead of reimplementing security logic from scratch. Generic functions that accept broad, loosely-typed argument bags (e.g., a single `authenticate()` call handling many auth methods) make it hard to trace which data is actually required and used, increasing the risk of auth bugs or unintended data exposure. Instead, define per-method request builders (e.g., `loginRequest`) so each auth flow's data dependencies are explicit and auditable.

Similarly, for permission/authorization checks, don't build parallel, custom mapping logic (e.g., manually mapping routes to API paths for capability checks) when an existing, centralized service already handles this responsibility correctly. Reusing the established service (e.g., the `capabilities` service) avoids duplicated, potentially inconsistent permission logic and keeps authorization checks centralized, testable, and easier to audit for security gaps.

In short: keep security-critical code paths explicit and traceable, and consolidate permission/auth logic in a single, well-tested service rather than duplicating it with ad-hoc mappings or overly generic functions.