---
title: Reduce repetitive code patterns
description: Favor concise, DRY, idiomatic code over long sequences of near-identical
  statements. When a function repeats the same pattern multiple times (e.g. a chain
  of `logical.Request` calls that only differ by path/data, or multiple `defer resp.Body.Close()`
  statements), refactor it into a loop over a slice of definitions, an inner helper
  function, or a single...
repository: hashicorp/vault#i27861marker20261205
label: Code Style
language: Go
comments_count: 5
repository_stars: 36605
---

Favor concise, DRY, idiomatic code over long sequences of near-identical statements. When a function repeats the same pattern multiple times (e.g. a chain of `logical.Request` calls that only differ by path/data, or multiple `defer resp.Body.Close()` statements), refactor it into a loop over a slice of definitions, an inner helper function, or a single shared statement rather than copy-pasting the pattern. Likewise, reuse existing helper methods instead of re-implementing their logic inline (e.g. call `role.StaticAccount.CredentialTTL()` instead of recomputing the TTL by hand), and use Go idioms like the blank identifier `_` for parameters that aren't used in a function signature.

Example - instead of repeating many similar requests:
```go
r := &logical.Request{Operation: ..., Path: "a", Data: ...}
resp, err := core.HandleRequest(ctx, r)
...
r = &logical.Request{Operation: ..., Path: "b", Data: ...}
resp, err = core.HandleRequest(ctx, r)
...
```
group them:
```go
requests := []*logical.Request{
    {Operation: ..., Path: "a", Data: ...},
    {Operation: ..., Path: "b", Data: ...},
}
for _, r := range requests {
    resp, err := core.HandleRequest(ctx, r)
    if err != nil || resp.IsError() {
        return fmt.Errorf("request to %s failed: %w", r.Path, err)
    }
}
```
This keeps functions short, easier to scan, and reduces the chance of copy-paste errors when one of the repeated blocks needs to change.