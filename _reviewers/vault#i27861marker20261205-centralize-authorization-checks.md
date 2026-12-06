---
title: Centralize authorization checks
description: UI authorization/capability checks must go through the shared `capabilities`
  and `permissions` services rather than making ad-hoc `/sys/capabilities-self` requests
  or hardcoding access logic in individual components. This ensures consistent behavior
  across the app and keeps the policy-to-route mapping in one place (e.g. the permissions
  service's API path...
repository: hashicorp/vault#i27861marker20261205
label: Security
language: JavaScript
comments_count: 2
repository_stars: 36605
---

UI authorization/capability checks must go through the shared `capabilities` and `permissions` services rather than making ad-hoc `/sys/capabilities-self` requests or hardcoding access logic in individual components. This ensures consistent behavior across the app and keeps the policy-to-route mapping in one place (e.g. the permissions service's API path map) instead of scattered checks.

Perform capability checks on demand, at the point where the gated action/UI element is rendered, instead of caching the result once at login. Policies can change during a session, so re-checking ensures the UI reflects the latest authorization state rather than stale data.

Since these are client-side UI gates only (server enforces real authorization), default to a permissive/fail-open state if the capability check request itself fails, so a transient network error doesn't block a user from an action they're actually permitted to perform:

```js
async fetchRenewCapability() {
  try {
    const { canRenewSelf } = await this.capabilities.fetchPathCapabilities('auth/token/renew-self');
    this.canRenewSelf = canRenewSelf;
  } catch (e) {
    // fail-open: don't block a permitted action due to a failed check
    this.canRenewSelf = true;
  }
}
```

When adding new gated nav links or routes, register them in the permissions helper's route map (or use the `has-permission` helper) rather than duplicating conditional logic in tests or components, so authorization rules stay centralized and consistent as routes evolve.