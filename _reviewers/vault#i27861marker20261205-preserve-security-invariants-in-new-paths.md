---
title: Preserve security invariants in new paths
description: When introducing new code paths, special-case branches, or refactors,
  explicitly verify they do not silently bypass existing security controls such as
  password hashing, constant-time comparisons, access-control enforcement, or capability
  scoping. New conditional logic is a common place for security regressions to slip
  in because it's easy to overlook the...
repository: hashicorp/vault#i27861marker20261205
label: Security
language: Go
comments_count: 4
repository_stars: 36605
---

When introducing new code paths, special-case branches, or refactors, explicitly verify they do not silently bypass existing security controls such as password hashing, constant-time comparisons, access-control enforcement, or capability scoping. New conditional logic is a common place for security regressions to slip in because it's easy to overlook the downstream security-critical step that the "normal" path still performs.

Concretely:
- If a code path writes or transmits a credential (e.g., a new password), ensure it still goes through the required hashing/encoding logic rather than executing the raw statement as-is.
- If a request handler must take constant time regardless of outcome (e.g., login attempts for existing vs. non-existent users), make sure every branch performs equivalent expensive work (e.g., always hash with bcrypt) so that timing cannot be used to enumerate valid accounts.
- If a feature toggles access based on system state (e.g., disabling CORS while sealed), ensure the change is applied in all the places that state can be reached, not just the "happy path" trigger, and use named constants (e.g., `CORSDisabled`) instead of magic values to avoid off-by-one/sign errors.
- When defining or reviewing authorization policies, ensure the granted capabilities are complete and precise (e.g., `patch` is distinct from `update`); don't assume a capability list implies broader access than it actually grants.

Example of a regression to avoid:
```go
for _, stmt := range stmts {
    if containsMultilineStatement(stmt) {
        // BUG: executes statement as-is, bypassing password hashing below.
        if err := dbtxn.ExecuteTxQuery(ctx, tx, m, stmt); err != nil {
            return err
        }
        continue
    }
    // normal path performs password hashing before execution
}
```
Instead, ensure the hashing step runs for every branch before the statement is executed, and add tests that cover each conditional branch against the security property it must uphold (hashing applied, constant timing, correct seal state enforcement, correct capability set).</description>
</RawReviewerOutputSchema>

