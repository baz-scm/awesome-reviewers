---
title: Specific assertions, consolidated tests
description: When adding test coverage, prefer extending an existing table-driven
  test over creating a new, near-duplicate test function. If a new test case shares
  setup/structure with an existing test (e.g., both build similar TLS auth clients),
  add a new case/entry to the existing table rather than duplicating the harness.
  This keeps related scenarios discoverable in...
repository: hashicorp/vault#i27861marker20261205
label: Testing
language: Go
comments_count: 3
repository_stars: 36605
---

When adding test coverage, prefer extending an existing table-driven test over creating a new, near-duplicate test function. If a new test case shares setup/structure with an existing test (e.g., both build similar TLS auth clients), add a new case/entry to the existing table rather than duplicating the harness. This keeps related scenarios discoverable in one place and avoids maintenance drift between similar tests.

Additionally, test assertions should verify specific, meaningful values rather than generic pass/fail checks. When asserting on errors, check the actual error message/content, not just that an error occurred or didn't. When a test fails, the failure message should clearly state both the expected and actual values so the discrepancy is obvious at a glance, e.g.:

```go
if newCFG.BindDN != cfg.BindDN {
    t.Fatalf("BindDN %q changed unexpectedly, found new value %q", cfg.BindDN, newCFG.BindDN)
}
```

rather than a vague message that only references one side of the comparison. This makes test failures self-explanatory and speeds up debugging.