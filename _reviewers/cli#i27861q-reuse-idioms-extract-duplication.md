---
title: Reuse idioms, extract duplication
description: 'Prefer existing standard-library and internal idioms over hand-rolled
  equivalents, and pull repeated literals or logic into a single named constant or
  helper rather than copy-pasting them. Concretely:'
repository: cli/cli#i27861q
label: Code Style
language: Go
comments_count: 16
repository_stars: 47542
---

Prefer existing standard-library and internal idioms over hand-rolled equivalents, and pull repeated literals or logic into a single named constant or helper rather than copy-pasting them. Concretely:

- Replace manual loops with stdlib helpers where one exists, e.g. use `slices.Contains(s, x)` directly instead of a local `contains`/`stringInSlice` wrapper, and use `new(v)` instead of a one-off `boolPtr`/`ptr` helper.
- When the same validation pattern recurs (mutually-exclusive flags, pairwise `if a != "" && b != ""`), use the shared helper (`cmdutil.MutuallyExclusive`) instead of re-implementing the check inline.
- When the same magic number or string literal appears more than once (a max-length, a truncation length, a "custom" scope tag, a byte/MB limit), hoist it into a single named `const` so every call site stays in sync, and reuse existing shared formatting helpers (e.g. `text.FormatSize`) instead of duplicating unit-conversion logic.
- Keep user-facing text formatted consistently with the rest of the codebase: wrap flag names in backticks in error messages, join lists for display with `", "` (not `","`), color identifiers with the established scheme (e.g. `Cyan`), and let `cobra` print the flag default instead of hand-writing `(default N)` in the flag description.
- Match existing conventions for multi-line string literals (e.g. dedent the closing backtick of a `heredoc.Doc` block consistently, and use `heredoc.Doc` rather than `heredoc.Docf` when there are no format arguments).

Example:
```go
// Avoid
func stringInSlice(a string, slice []string) bool {
    for _, b := range slice {
        if b == a {
            return true
        }
    }
    return false
}

// Prefer: inline the stdlib call at each use site
if slices.Contains(slice, a) { ... }
```

Applying this consistently prevents drift between duplicated copies of the same rule or value and keeps the codebase's formatting predictable for readers.