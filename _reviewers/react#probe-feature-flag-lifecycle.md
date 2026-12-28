---
title: Feature flag lifecycle
description: 'Manage feature flags carefully across their entire lifecycle:


  1. **Gate for dead-code elimination.** Keep the top-level `if (enableSomeFlag) {
  ... }` check and nest all related logic directly inside it, rather than splitting
  logic out or only guarding internal calls. This preserves correct DCE and readability:'
repository: facebook/react#probe
label: Configurations
language: JavaScript
comments_count: 6
repository_stars: 251678
---

Manage feature flags carefully across their entire lifecycle:

1. **Gate for dead-code elimination.** Keep the top-level `if (enableSomeFlag) { ... }` check and nest all related logic directly inside it, rather than splitting logic out or only guarding internal calls. This preserves correct DCE and readability:
```js
if (enableAsyncDebugInfo) {
  const debugValue = moduleObject == null ? undefined : moduleObject.default;
  resolveDebugValue(debugValue);
  ioInfo.value.status = 'fulfilled';
  ioInfo.value.value = debugValue;
}
```
Don't rely on a flag being "implicitly" checked elsewhere (e.g. via an unrelated condition) — explicitly gate the block.

2. **Be consistent across all call sites.** If a shared function or API is only valid/dev-safe under a flag, every call site that invokes it must apply the same gate, not just some of them.

3. **Use the standard test helper.** In tests, gate flag-dependent assertions with `gate('flagName')` rather than importing the raw feature-flag module directly, so tests stay consistent with the flag-rollout tooling.

4. **Follow safe rollout order when removing flags.** Never delete a flag outright without first confirming it has been fully enabled (e.g., in OSS) for a reasonable period. This allows an easy rollback if the feature causes issues. If the impact of flipping or removing a flag is uncertain (e.g., unclear effect on internal/FB infra), keep the flag in place rather than deleting it, and continue exporting the existing behavior safely.

Following this discipline avoids dead-code bloat, inconsistent behavior between guarded and unguarded call sites, and risky flag removals that can't be safely rolled back.</description>
