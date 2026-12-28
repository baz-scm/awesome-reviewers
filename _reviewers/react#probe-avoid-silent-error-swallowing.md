---
title: Avoid silent error swallowing
description: Never catch an error and silently drop it, fall back, or produce a different
  result without telling someone. If a failure is expected and safe to ignore, narrow
  the catch to that specific condition (e.g. check `err.code`) and rethrow everything
  else; if it's unexpected or affects correctness, surface it with `console.error`/`console.warn`
  or fail loudly...
repository: facebook/react#probe
label: Error Handling
language: JavaScript
comments_count: 9
repository_stars: 251678
---

Never catch an error and silently drop it, fall back, or produce a different result without telling someone. If a failure is expected and safe to ignore, narrow the catch to that specific condition (e.g. check `err.code`) and rethrow everything else; if it's unexpected or affects correctness, surface it with `console.error`/`console.warn` or fail loudly (throw, exit the build, etc.) rather than letting the program continue with a subtly wrong result. When you re-wrap or re-throw an error, preserve the original via `{cause: error}` so the root cause isn't lost. Also avoid making behavior conditional on `__DEV__` when the underlying problem exists in both environments — use `console.error` for the dev-only diagnostic, not a dev-only throw, so production and development take the same code path.

Example of a properly narrowed catch that still surfaces unexpected failures:

```js
try {
  unlinkSync(`build/node_modules/${name}/${filename}`);
} catch (err) {
  // Expected: file may not exist in this channel — safe to ignore.
  // Anything else should halt the build.
  if (err.code !== 'ENOENT') {
    throw err;
  }
}
```

Example of preserving the cause when converting a caught error into a result:

```js
try {
  const hooksTree = inspectHooksOfFiberWithoutDefaultDispatcher(fiber, dispatcherRef);
  info.hooks = normalizeHooks(hooksTree);
} catch (error) {
  // Keep the original error accessible instead of swallowing it.
  return {error: new Error('Failed to inspect hooks.', {cause: error})};
}
```

Before adding a fallback or `try { } catch {}` guard, ask: who finds out when this path is taken, and is it safe to assume the only possible failure is the one we're handling?