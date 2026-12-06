---
title: Precise test assertions
description: Acceptance and integration test assertions must precisely verify the
  intended behavior, not pass vacuously or rely on unverified assumptions. Avoid tautological
  checks such as `stdout ''`, which matches any output including non-empty text; use
  an explicit negative match like `! stdout .` to assert empty output. When matching
  structured output (e.g., via a...
repository: cli/cli#i27861q
label: Testing
language: Other
comments_count: 3
repository_stars: 47542
---

Acceptance and integration test assertions must precisely verify the intended behavior, not pass vacuously or rely on unverified assumptions. Avoid tautological checks such as `stdout ''`, which matches any output including non-empty text; use an explicit negative match like `! stdout .` to assert empty output. When matching structured output (e.g., via a jq-assert helper), anchor regexes with `^...$` so substrings like `Updated Title` don't falsely match `Updated Title (something)`. Before asserting on derived values (e.g., archive filenames based on tag names), confirm the actual runtime behavior against the real system rather than inferring it from unrelated or narrower unit tests—differing input shapes (e.g., semver vs. arbitrary tags) can produce different results. Additionally, when adding a new test for a feature with multiple code paths (e.g., fast-forward vs. forced branch update), add companion tests covering the other significant paths so test coverage reflects all meaningful behaviors, not just the common case.</description>
</invoke>
