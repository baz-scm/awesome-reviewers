---
title: Guard concurrent state mutations
description: When multiple goroutines or processes can touch the same mutable state
  (files, config, in-memory slices), make the locking/synchronization contract explicit
  and cover the whole critical section, not just part of it.
repository: cli/cli#i27861q
label: Concurrency
language: Go
comments_count: 5
repository_stars: 47542
---

When multiple goroutines or processes can touch the same mutable state (files, config, in-memory slices), make the locking/synchronization contract explicit and cover the whole critical section, not just part of it.

- Acquire the lock before reading state that will be mutated, and hold it through every step of the read-modify-write, including any rollback on failure (e.g. global Git config updates must take `<target>.lock` before reading and keep it held through write/sync/close/rename/rollback so concurrent edits aren't lost).
- Gate destructive or state-changing operations on actually holding the lock. If lock acquisition fails (e.g. on a network mount without flock support), skip the destructive cleanup rather than mutating shared state unprotected:

```go
if lockHeld {
    _ = c.removeCredentialForUser(hostname, username)
}
```

- Lock-free reads are only acceptable for genuinely read-only paths, and only if you verify consistency (e.g. compare file contents/mtimes before and after the read) instead of silently risking a torn view.
- When fanning work out across goroutines to produce a shared result (e.g. per-item success/failure lists), don't use raw unbuffered channels sized by guesswork, since a slow consumer can deadlock producers. Prefer mutex-guarded shared slices/maps or a channel sized to the known number of producers, and continue processing remaining work items after a per-item failure instead of bailing out and leaving state partially applied:

```go
var mu sync.Mutex
var failed, succeeded []string

appendFailed := func(msg string) {
    mu.Lock()
    defer mu.Unlock()
    failed = append(failed, msg)
}
```

- Future parallelization of independent operations (e.g. a bounded worker pool for batch deletes) is fine, but must preserve input/result ordering and should be called out explicitly as a design point, not bolted on silently.

Applying this consistently prevents deadlocks, lost updates, and races when introducing concurrency into previously single-threaded code paths.