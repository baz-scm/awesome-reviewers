---
title: Pin and scope CI triggers
description: CI workflows should be deterministic and precisely scoped so behavior
  doesn't drift or race unexpectedly. When pinning third-party actions to a commit
  SHA (with a version comment for readability), double-check that no implicit defaults
  are lost — e.g. `dtolnay/rust-toolchain@stable` implicitly selected the "stable"
  toolchain via the ref, so pinning to a SHA...
repository: facebook/react#probe
label: CI/CD
language: Yaml
comments_count: 6
repository_stars: 251678
---

CI workflows should be deterministic and precisely scoped so behavior doesn't drift or race unexpectedly. When pinning third-party actions to a commit SHA (with a version comment for readability), double-check that no implicit defaults are lost — e.g. `dtolnay/rust-toolchain@stable` implicitly selected the "stable" toolchain via the ref, so pinning to a SHA requires adding an explicit `toolchain: stable` input to preserve behavior:

```yaml
- uses: dtolnay/rust-toolchain@d915a31d3cb64096b97269d1c7dd6373c82e7d31 # v1
  with:
    toolchain: stable
```

Likewise, pin or lock tool/runtime versions used inside jobs (e.g. Chrome/Chromium) when the CI base image's version isn't stable, to avoid flaky failures from unexpected upstream changes.

For job/step ordering and artifact actions, be aware that upgrading an action can change its internal assumptions (e.g. when it reads `GITHUB_EVENT_PATH`); verify that step ordering still holds after bumping action versions, and add a comment explaining why ordering matters.

Trigger conditions and event selection must be narrow and exact to avoid races or false positives. Prefer dedicated events (e.g. `pull_request: types: [labeled]`) over inferring label state from a different event, since the two workflows can race. Similarly, when matching text such as a slash-command in a comment, use `startsWith`/exact match rather than `contains`, since `contains` can match unintended substrings (e.g. a URL containing `/land`):

```yaml
# Avoid:
if: contains(github.event.comment.body, '/land')
# Prefer:
if: startsWith(github.event.comment.body, '/land')
```

Finally, remove redundant or unreachable configuration (e.g. a `default` on an input already marked `required: true`) and avoid re-implementing checks that the underlying tool already performs, to keep workflows minimal and easy to reason about.