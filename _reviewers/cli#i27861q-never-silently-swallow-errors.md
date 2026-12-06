---
title: Never silently swallow errors
description: 'Never discard an error or let it get overwritten without acting on it,
  even in "best effort" cleanup, rollback, or fallback code paths. Dropping an error
  silently leads to misleading outcomes: a reported "removed" status when the removal
  actually failed, an empty credential sent with no indication the refresh was rejected,
  or a scan that reports "no results...'
repository: cli/cli#i27861q
label: Error Handling
language: Go
comments_count: 15
repository_stars: 47542
---

Never discard an error or let it get overwritten without acting on it, even in "best effort" cleanup, rollback, or fallback code paths. Dropping an error silently leads to misleading outcomes: a reported "removed" status when the removal actually failed, an empty credential sent with no indication the refresh was rejected, or a scan that reports "no results found" when the real problem was a typo'd directory that doesn't exist. Before writing `_ = someCall()` or ignoring a returned error, ask whether the caller or the user needs to know about it.

This is especially important for multi-step operations where an early step succeeds but a later step fails (e.g. a resource is created but a follow-up mutation like setting labels or an issue type fails). Returning `(nil, err)` in that case throws away information the user needs to recover (such as the URL of the thing that was actually created) and makes a partial success look like total failure. Instead, return the partial result alongside the error so the caller can report what succeeded and what didn't:

```go
node, err := c.editLabels(repo, created.ID, addIDs, nil)
if err != nil {
    // Preserve the created discussion so the caller can still print its URL
    // and exit non-zero with a clear "created but labels failed" message,
    // instead of hiding the fact that anything was created at all.
    return mapDiscussion(*created), fmt.Errorf("discussion created but failed to apply labels: %w", err)
}
```

Likewise, when a fallback or recovery path itself fails (e.g. a worktree lookup used to build a better error message), don't discard that secondary error — join it with the original so whoever debugs the failure has both pieces of information, e.g. `fmt.Errorf("cannot update branch %q: %w; also cannot retrieve worktrees: %w", branch, err, worktreeErr)`.

When reviewing code, look for: dropped/ignored errors from secondary or "fire and forget" operations, error branches that discard already-gathered results, and any place where "the operation partly worked" collapses into a single opaque failure.