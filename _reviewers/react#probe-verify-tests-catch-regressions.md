---
title: Verify tests catch regressions
description: A test is only useful if it actually fails when the bug or fix it targets
  is absent. Before submitting a new or modified test, run it against the pre-fix
  code (or with the guard/fix removed) and confirm it fails for the right reason,
  then confirm it passes with the fix. Watch for tests that pass "by accident," e.g.
  because a mock hides the real behavior (a...
repository: facebook/react#probe
label: Testing
language: JavaScript
comments_count: 10
repository_stars: 251678
---

A test is only useful if it actually fails when the bug or fix it targets is absent. Before submitting a new or modified test, run it against the pre-fix code (or with the guard/fix removed) and confirm it fails for the right reason, then confirm it passes with the fix. Watch for tests that pass "by accident," e.g. because a mock hides the real behavior (a focus mock that never dispatches a real focus event, masking a reversed-traversal bug), an error is silently swallowed (`onError() {}`), or the assertion only checks a side effect (like "it didn't throw") instead of the actual invariant being fixed.

To keep tests faithful:
- Prefer exercising the real, observable code path (actual DOM/browser APIs, public events, the feature's own mechanism) over mocking internals or asserting through an unrelated code path that happens to look similar (e.g. testing a devtools overlay by reading from the profiler store instead of subscribing to the overlay's own event).
- Never silence or discard errors/warnings in a test; capture them and assert on what was captured.
- When adding a regression test, include a short note (or a second "fails on base" case) showing what makes it distinguishing — a test that already passes without the change provides no protection and should either be deleted, justified as a characterization test, or strengthened so it actually exercises the fixed path.

Example of a weak vs. strengthened regression test:
```js
// Weak: passes even with the guard removed, because there's no continuation
// to expose the corrupted state.
it('re-entrant message event is a no-op', () => {
  scheduleCallback(NormalPriority, () => {
    performWorkUntilDeadline();
  });
});

// Strengthened: fails on the base implementation because the outer loop
// tries to save a continuation into state the re-entrant call corrupted.
it('re-entrant message event preserves a task continuation', () => {
  scheduleCallback(NormalPriority, () => {
    performWorkUntilDeadline();
    return () => { /* continuation */ };
  });
});
```