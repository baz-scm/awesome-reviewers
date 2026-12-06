---
title: Defensive automation scripts
description: 'CI/CD scripts that dispatch workflows, mutate git state, or shell out
  to external tools must validate their full preconditions before acting and guarantee
  a safe rollback on failure. Specifically:'
repository: cli/cli#i27861q
label: CI/CD
language: Shell
comments_count: 4
repository_stars: 47542
---

CI/CD scripts that dispatch workflows, mutate git state, or shell out to external tools must validate their full preconditions before acting and guarantee a safe rollback on failure. Specifically:

1. Before dispatching new work (e.g., triggering a workflow run), check for all possible "in-flight" states, not just the obvious ones (e.g., `queued`/`in_progress` but also `waiting`/`pending`), to avoid duplicate dispatches.
2. Before creating a temporary branch or otherwise mutating the working tree, verify both the index and tracked working tree are clean; abort immediately if not.
3. If an automated process fails partway through (e.g., a lint/test step fails after `go fix` has modified files), restore the tracked index and worktree to a known-good state (e.g., from HEAD) before switching branches or deleting temporary branches, so the repository is never left dirty.
4. When checking for required tooling, validate the actual capability needed (e.g., that a required Python module like `pyyaml` is importable), not just that the interpreter/binary exists — surface a clear, actionable error message (e.g., "python3 is missing the PyYAML module (try: python3 -m pip install pyyaml)").

Example pattern for safe temp-branch mutation:
```bash
# Precondition: fail closed if the tree isn't clean
if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "error: working tree is not clean" >&2
  exit 1
fi

git checkout -b "$tmp_branch"
# ... mutate files ...
if ! run_validations; then
  git checkout -- .          # restore tracked worktree
  git reset --hard HEAD      # restore index
  git checkout "$original_branch"
  git branch -D "$tmp_branch"
  exit 1
fi
```

Always test the failure path explicitly (e.g., force a validation failure, or mock an active/pending run) to confirm the script leaves no duplicate dispatch, no dirty worktree, and no orphaned branch behind.