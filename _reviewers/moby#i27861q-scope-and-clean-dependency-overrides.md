---
title: Scope and clean dependency overrides
description: Keep configuration entries (go.mod replace directives, .gitattributes
  patterns, version pins) scoped to exactly what changed, and ensure version references
  stay consistent and accurate across all related files.
repository: moby/moby#i27861q
label: Configurations
language: Other
comments_count: 5
repository_stars: 72354
---

Keep configuration entries (go.mod replace directives, .gitattributes patterns, version pins) scoped to exactly what changed, and ensure version references stay consistent and accurate across all related files.

- Scope minimally: a `replace` directive should target only the module(s) that actually changed. If only `client` depends on a fork, don't add a redundant `replace` in `api/go.mod` too — this avoids unnecessary vendoring/code churn. Similarly, glob patterns in files like `.gitattributes` should be as broad or narrow as the intent requires (e.g. prefer a general `**/*.pb.go` over an overly specific `/daemon/**/*.pb.go` if the rule should apply repo-wide).
- Flag temporary overrides clearly and remove them before merge: a `replace` pointing to a personal fork or pseudo-version for testing purposes must carry an explicit marker (e.g. `// FIXME(user): testing <link-to-upstream-PR>`) and a tracked follow-up to remove it once the upstream change is tagged/released. Don't let a temporary/test replace directive land in a merged PR.
- Keep versions consistent: when bumping a dependency, make sure the version in `go.mod`, the PR title/description, `go.sum`, and `vendor/modules.txt` all agree. Mismatched versions (e.g. `require` says `v0.3.1` while the PR title says `v0.3.2`) make it impossible to verify what's actually shipped and complicate future bisecting.
- Favor discoverability for hand-maintained version pins: when a version is pinned inline in a script (e.g. `hack/make.ps1`), prefer keeping the update-tooling annotation (e.g. a `renovate:` comment) next to the version itself rather than moving the logic entirely into a separate automation config, so the pin remains easy to find and reason about when reading or refactoring the code.

Example of a properly flagged temporary override:
```go
// FIXME(thaJeztah): testing https://github.com/moby/go-archive/pull/93 — remove once tagged upstream
replace github.com/moby/go-archive => github.com/thaJeztah/go-archive v0.0.0-20260731141554-6c3be27c2c56
```