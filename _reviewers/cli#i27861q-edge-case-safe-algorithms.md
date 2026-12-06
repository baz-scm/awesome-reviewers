---
title: Edge-case safe algorithms
description: When implementing string/number processing algorithms (splitting, parsing,
  truncating, rounding), explicitly reason about boundary conditions and the correct
  unit of measurement, and add regression tests that target those boundaries.
repository: cli/cli#i27861q
label: Algorithms
language: Go
comments_count: 4
repository_stars: 47542
---

When implementing string/number processing algorithms (splitting, parsing, truncating, rounding), explicitly reason about boundary conditions and the correct unit of measurement, and add regression tests that target those boundaries.

Common pitfalls to avoid:
- Chained truncating integer division compounds rounding error. `FuzzyIn` computed `int(d.Hours())/24/30`, which silently reports one unit too low right at a round-number boundary (e.g. a 6-month token reads "in about 5 months" one second after issuance). Prefer a single division followed by an explicit rounding step, and test values just under/at/over a unit boundary.
- Truncating strings by byte length assumes a byte == a character, which breaks on multi-byte encodings and can slice into the middle of a rune, or mismatch server-side logic that counts in a different unit (e.g. C# UTF-16 code units vs Go bytes/runes). When truncation must match an external system's behavior, encode/decode in that system's unit before slicing, and test with non-ASCII input (emoji, CJK, etc.).
- Unbounded or over-eager splitting can consume delimiters that are legitimately part of the data. Use a count-limited split (e.g. `strings.SplitN`) sized to the exact number of fields you expect, rather than an unbounded split, so delimiter characters embedded in free-form fields (like a commit body containing commas) don't shift or merge later fields. When adding a new field, only increase the split count — don't switch to an unbounded split.
- When parsing ambiguous separators (e.g. `@` as both a version delimiter and a path/package separator), encode the actual disambiguation rule in code (e.g. "only treat the final `@` as a version delimiter if its suffix contains no `/`") and cover it with a test case using a realistic ambiguous input.

Example fix for the rounding case:
```go
// Before: chained truncating division
days := int(d.Hours()) / 24
months := int(d.Hours()) / 24 / 30 // truncates twice, biased low

// After: single division + explicit rounding
days := int(math.Round(d.Hours() / 24))
months := int(math.Round(d.Hours() / 24 / 30))
```

Before merging such logic, validate it against known edge cases (unit boundaries, multi-byte/multi-unit encodings, delimiter-in-data scenarios) and add tests that fail on the old implementation to prove the fix.</description>
</invoke>
