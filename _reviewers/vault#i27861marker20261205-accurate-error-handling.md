---
title: Accurate error handling
description: 'Error-handling code must correctly distinguish real failures from benign
  conditions, and reported messages must reflect the true final state.


  - Check only the error condition that actually indicates failure. Don''t conflate
  an empty/optional result with an error (e.g. test `err != nil` rather than `result
  == nil || err != nil` when an empty result is...'
repository: hashicorp/vault#i27861marker20261205
label: Error Handling
language: Go
comments_count: 6
repository_stars: 36605
---

Error-handling code must correctly distinguish real failures from benign conditions, and reported messages must reflect the true final state.

- Check only the error condition that actually indicates failure. Don't conflate an empty/optional result with an error (e.g. test `err != nil` rather than `result == nil || err != nil` when an empty result is valid), and guard optional-field parsing with presence checks (`if len(field) > 0 { ... }`) so missing optional configuration doesn't generate spurious error logs for otherwise valid configs.
- When unwrapping or surfacing errors, drill down to the actionable underlying cause rather than just the outer wrapper message — e.g. check `if w, ok := err.(errwrap.Wrapper); ok` and extract the wrapped error before calling `.Error()`, since the outer message can hide the real (e.g. enterprise-only feature) cause.
- Prefer early returns on error (`if err != nil { return nil, err }`) over wrapping the success path in `else` blocks, and guard resource cleanup (e.g. `defer resp.Body.Close()`) against nil responses before deferring.
- If a recovery/compensating action (such as reverting storage after a failed update) succeeds, don't leave a stale warning/error response that implies the operation failed — update the response to reflect the actual final outcome, and only emit the error/warning path when the recovery itself fails.
- Centralize validation/guard logic in the component responsible for enforcing it (e.g. a wrapper helper that invokes multiple sub-operations should own the conditional checks) rather than duplicating or omitting it in both caller and callee.
- For CLI/tool entry points, ensure failures result in a non-zero process exit code (e.g. `os.Exit(1)`) so automated build/CI systems correctly detect failures instead of silently printing an error and exiting 0.