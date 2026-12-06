---
title: Explicit nil checks and semantics
description: 'Always guard against nil before dereferencing a pointer or optional
  struct field, and make the meaning of a nil/zero return value explicit and unambiguous.
  When a function can return a pointer that may be nil in valid (non-error) circumstances,
  check for nil before use rather than assuming it is always populated:'
repository: hashicorp/vault#i27861marker20261205
label: Null Handling
language: Go
comments_count: 5
repository_stars: 36605
---

Always guard against nil before dereferencing a pointer or optional struct field, and make the meaning of a nil/zero return value explicit and unambiguous. When a function can return a pointer that may be nil in valid (non-error) circumstances, check for nil before use rather than assuming it is always populated:

```go
cfg, err := b.Config(ctx, req)
if err != nil {
    return nil, err
}
if cfg == nil || cfg.CaseSensitiveNames == nil {
    // handle "not configured" case explicitly instead of panicking
    return nil, nil
}
if !*cfg.CaseSensitiveNames {
    ...
}
```

Similarly, clearly distinguish between "no error" and "not found" states instead of conflating them with a single nil check. If a caller needs to know whether an absence is an error, an empty result, or a legitimately unset value, make that distinction explicit (e.g., via separate return values, sentinel errors, or documented contracts) rather than relying on both `err == nil` and `resp == nil`/zero-value heuristics that can be ambiguous (e.g., a 404 response with `err == nil`, or a flag like `ReturnErrorOnMissing` that should force an explicit error rather than silently returning `nil, nil`).

When checking whether an optional configuration is "set," do not rely on a zero value of an optional field as a reliable indicator of "unset," since zero can be a valid value for that field. Instead, check only the fields that are actually required to determine presence:

```go
// RotationWindow is optional even when RotationSchedule is set, so don't
// use its zero value to detect "not configured."
return previousConfig.HasRotationJobConfigured() &&
    (p.DisableAutomatedRotation ||
        (p.RotationSchedule == "" && p.RotationPeriod == 0))
```

Applying these practices prevents nil pointer panics, removes ambiguity around "not found" vs "error" vs "unset," and avoids subtle bugs from misusing zero values of optional fields as unset indicators.</description>
