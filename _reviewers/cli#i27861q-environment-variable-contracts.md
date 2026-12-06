---
title: Environment variable contracts
description: 'Treat every environment variable and configuration source as an explicit,
  well-defined contract rather than an implicit side effect:


  1. Document any env var your code sets for or reads from another process (e.g. extensions,
  subprocess detection). If `GH_EXTENSION`/`GH_PATH` are part of the contract with
  extensions, they must be documented in help text; if...'
repository: cli/cli#i27861q
label: Configurations
language: Go
comments_count: 7
repository_stars: 47542
---

Treat every environment variable and configuration source as an explicit, well-defined contract rather than an implicit side effect:

1. Document any env var your code sets for or reads from another process (e.g. extensions, subprocess detection). If `GH_EXTENSION`/`GH_PATH` are part of the contract with extensions, they must be documented in help text; if you don't want to commit to the contract, don't expose it at all.

2. When detecting signals from the environment (agent names, CI, feature availability), match variable names and values precisely and only use signals intended for your audience. Avoid broad/ambiguous vars that happen to be set for unrelated reasons (e.g. an IDE-only var like `OPENCODE_CALLER`), and account for platform differences when parsing values such as `PATH` (e.g. check both `/` and `\` separators on Windows):

```go
// Anchored to a path separator so it only matches ".pi/agent" as a real
// path segment on both Unix and Windows.
if strings.Contains(valueOf("PATH"), "/.pi/agent") || strings.Contains(valueOf("PATH"), "\\.pi\\agent") {
    return agentPi
}
```

3. Clearly distinguish *persisted* configuration from *ambient* environment overrides. Don't let an env var like `GH_HOST` make a host look "configured" in `hosts.yml` when it isn't; add dedicated accessors (e.g. `PersistedHosts()`) that read only the persisted keys, and preserve the exact configured host key (not just its normalized form) so later lookups resolve against the same entry.

4. For host- or environment-specific capabilities (e.g. features only on github.com/GHEC, not GHES), prefer explicit boolean feature fields over generic/implicit checks. This keeps behavior predictable across environments and enables clear, user-friendly error messages when a feature isn't supported on a given host.

Applying these practices prevents silent breakage when env vars or config semantics change, avoids leaking undocumented behavior as a de facto contract, and keeps configuration resolution correct across hosts and platforms.</description>
