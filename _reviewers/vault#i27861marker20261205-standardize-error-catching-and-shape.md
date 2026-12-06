---
title: Standardize error catching and shape
description: Only catch the specific error conditions your code is designed to handle
  (e.g., a 404 when an optional resource may not exist); let all other errors propagate
  so they reach the user and render correctly in error templates. Avoid broad catch-alls
  that silently swallow permission errors, network failures, or other unexpected conditions.
repository: hashicorp/vault#i27861marker20261205
label: Error Handling
language: TypeScript
comments_count: 5
repository_stars: 36605
---

Only catch the specific error conditions your code is designed to handle (e.g., a 404 when an optional resource may not exist); let all other errors propagate so they reach the user and render correctly in error templates. Avoid broad catch-alls that silently swallow permission errors, network failures, or other unexpected conditions.

When catching and re-throwing, use a shared parsing utility (e.g. `api.parseError`) rather than ad-hoc error handling, and preserve a consistent error shape across the app (e.g. always use `status` rather than mixing `status`/`httpStatus`) so errors can be consumed uniformly by shared UI components like a common error-display component. Centralize error normalization/parsing logic in one place (such as a base class or service) so child implementations only need to handle special cases, and let common failures bubble up naturally.

Example:
```ts
async fetchSnapshots() {
  try {
    const { keys } = await this.api.sys.systemListStorageRaftSnapshotLoad(...);
    return keys as string[];
  } catch (e) {
    const error = await this.api.parseError(e);
    // only treat 404 as "no snapshots exist"; everything else should surface
    if (error.status === 404) {
      return [];
    }
    throw { httpStatus: error.status, ...error };
  }
}
```

This avoids accidentally hiding permission or server errors behind a generic catch block, and ensures the error payload shape is predictable for downstream error-handling UI.