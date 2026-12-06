---
title: Test isolation and cleanup
description: Tests must be isolated and self-cleaning, relying on framework-provided
  utilities for setup/teardown instead of manual implementations. This reduces boilerplate,
  prevents leaked state, and guards against order-dependent failures.
repository: hashicorp/vault#i27861marker20261205
label: Testing
language: Markdown
comments_count: 4
repository_stars: 36605
---

Tests must be isolated and self-cleaning, relying on framework-provided utilities for setup/teardown instead of manual implementations. This reduces boilerplate, prevents leaked state, and guards against order-dependent failures.

- Prefer built-in test helpers that handle lifecycle automatically. For example, use Ember's `setupMirage(hooks)` instead of manually creating and shutting down a mirage server, and use Go's `t.TempDir()` instead of manually creating/cleaning temp directories:
```javascript
// Good: setupMirage handles server creation and shutdown automatically
module('Integration | Component | my-component', function (hooks) {
  setupRenderingTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(function () {
    this.server.create('model', { id: 1, name: 'Test Item' });
  });
});
```
```go
// Good: t.TempDir() auto-cleans after the test
func TestWithTempFile(t *testing.T) {
    dir := t.TempDir()
    // use dir; no manual cleanup needed
}
```
- Design tests so they do not share state or depend on execution order. In Go, use `t.Parallel()` in subtests to surface and prevent hidden dependencies between tests.
- Only group tests into shared modules/suites (e.g., nested `module` blocks) when they genuinely need a common setup (shared `beforeEach`/fixture context). Avoid nesting modules purely for cosmetic organization, as it adds confusion without functional benefit.
- Always clean up any resources a test creates (servers, files, connections); if a resource isn't cleaned up automatically by a helper, do so explicitly in an `afterEach`/`defer`/teardown step.