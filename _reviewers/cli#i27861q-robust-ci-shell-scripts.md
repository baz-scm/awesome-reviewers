---
title: Robust CI shell scripts
description: 'Write CI workflow steps and shell scripts defensively and prefer built-in
  tooling over hand-rolled logic. Specifically:


  1. Quote all shell variables, especially constructed paths, to avoid word-splitting
  and globbing bugs. Be consistent throughout a script—don''t mix quoted and unquoted
  usages of the same variable.'
repository: cli/cli#i27861q
label: CI/CD
language: Yaml
comments_count: 6
repository_stars: 47542
---

Write CI workflow steps and shell scripts defensively and prefer built-in tooling over hand-rolled logic. Specifically:

1. Quote all shell variables, especially constructed paths, to avoid word-splitting and globbing bugs. Be consistent throughout a script—don't mix quoted and unquoted usages of the same variable.
   ```bash
   # Bad
   security unlock-keychain -p $PW $RUNNER_TEMP/build.keychain

   # Good
   security unlock-keychain -p "$PW" "$RUNNER_TEMP/build.keychain"
   ```

2. Prefer a tool's native capabilities over reimplementing them manually. For example, use `go mod tidy -diff` and `go fix -diff` instead of running the command and manually diffing/asserting no changes, and use an action's `version-file` input instead of parsing the file yourself in a shell step:
   ```yaml
   # Bad
   - run: go mod tidy && git diff --exit-code

   # Good
   - run: go mod tidy -diff
   ```

3. Avoid redundant conditionals or duplicated logic across steps. If an `if:` condition on a step already guarantees a value (e.g. `environment == 'production'`), don't also gate an env var or downstream step with the same check in a way that makes it tautological—simplify to a single condition.
   ```yaml
   # Bad: GPG_SIGN is always true here since the step only runs in production
   - name: Run createrepo
     env:
       GPG_SIGN: ${{ inputs.environment == 'production' }}

   # Good
   - name: Run createrepo
     if: ${{ inputs.environment == 'production' }}
   ```

Applying these practices reduces subtle platform-specific bugs (e.g., bash not respecting `$PATHEXT` on Windows, unquoted paths with spaces), keeps workflows easier to maintain, and ensures CI logic stays in sync with the actual behavior of the tools being invoked.</description>
</invoke>
