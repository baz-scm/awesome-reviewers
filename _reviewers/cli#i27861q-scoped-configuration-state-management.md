---
title: Scoped configuration state management
description: Configuration changes that touch shared system state—environment variables,
  registry entries, install paths, or signing settings—must be scoped correctly, idempotent,
  and cleanly reversible. When introducing platform- or environment-specific settings
  (e.g., build flags, terminal-only dependencies), isolate them so they don't break
  unrelated platforms or...
repository: cli/cli#i27861q
label: Configurations
language: Other
comments_count: 5
repository_stars: 47542
---

Configuration changes that touch shared system state—environment variables, registry entries, install paths, or signing settings—must be scoped correctly, idempotent, and cleanly reversible. When introducing platform- or environment-specific settings (e.g., build flags, terminal-only dependencies), isolate them so they don't break unrelated platforms or modes. When writing to persistent state such as PATH or the registry, ensure upgrades/uninstalls remove or update prior values rather than leaving stale duplicates (e.g., an old PATH entry pointing to a removed install directory), and keep installation scopes (per-machine vs per-user) distinct with separate directories, registry keys, and component GUIDs to avoid conflicts if both are present. Where the underlying tooling supports it, prefer configuration formats that allow multiple values (e.g., multiple signing keys) over single hard-coded values, to support rotation and flexibility without breaking changes. Always verify, after an install/upgrade/uninstall cycle, that configuration state is consistent and no orphaned entries remain.