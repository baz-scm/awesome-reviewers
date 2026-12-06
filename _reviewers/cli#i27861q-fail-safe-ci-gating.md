---
title: Fail-safe CI gating
description: CI/CD gates and automation steps must treat missing, ambiguous, or truncated
  data as a reason to block or skip, never as an implicit pass. When a workflow reads
  external state (API results, status rollups, dependency graphs, PR listings) to
  make a go/no-go decision, explicitly detect the "I don't know" case and fail closed
  rather than silently defaulting to...
repository: cli/cli#i27861q
label: CI/CD
language: Markdown
comments_count: 5
repository_stars: 47542
---

CI/CD gates and automation steps must treat missing, ambiguous, or truncated data as a reason to block or skip, never as an implicit pass. When a workflow reads external state (API results, status rollups, dependency graphs, PR listings) to make a go/no-go decision, explicitly detect the "I don't know" case and fail closed rather than silently defaulting to success.

Apply this by:
- Requesting the exact permissions/scopes needed to read the data a gate depends on (e.g., `checks: read`/`statuses: read` for `statusCheckRollup`), and verifying with the actual workflow token, not a developer token with broader scopes.
- Distinguishing "no pending work" from "could not read the state" — a null or unreadable field must be classified as pending/blocking and logged as such (e.g. `<check status unreadable>`), not counted as zero.
- Basing safety/reachability inferences on the real, deterministic build graph or matrix (e.g. `go mod vendor` + `go list -deps` across every OS/arch actually shipped), not on a convenient subset or on the absence of a direct import, which can be a false signal for indirect dependencies.
- Surfacing any hard limits (pagination caps, listing limits, truncated results) with a visible `::warning::` so silent data loss becomes an operational signal instead of a latent bug.
- Never relying on undefined/implicit tool behavior for credentials or inputs — provide an explicit fallback (e.g. `token: ${{ steps.app-token.outputs.token || github.token }}`) instead of letting an empty secret fall through to unspecified default handling.
- Pinning actions to a resolvable version reference (e.g. `@v3.3.0`) rather than a bare SHA with a trailing comment, so the lock file records a meaningful version label instead of silently falling back to the SHA itself.

Example of fail-safe status handling:
```bash
# WRONG: null rollup silently counts as "no pending checks"
pending=$(jq '[.statusCheckRollup[]? | select(.state=="PENDING")] | length' <<<"$pr")
[ "$pending" -eq 0 ] && echo "ready"

# RIGHT: unreadable state is treated as pending and logged
if [ "$(jq '.statusCheckRollup' <<<"$pr")" = "null" ]; then
  echo "skipped, checks still pending: <check status unreadable>"
elif [ "$(jq '[.statusCheckRollup[]? | select(.state=="PENDING")] | length' <<<"$pr")" -eq 0 ]; then
  echo "ready"
fi
```

This keeps automated CI/CD decisions honest: every gate either has solid evidence for its conclusion or visibly refuses to conclude.