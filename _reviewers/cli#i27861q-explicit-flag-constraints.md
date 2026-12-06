---
title: Explicit flag constraints
description: 'When documenting CLI commands, flags, or APIs, explicitly spell out
  all usage constraints rather than leaving them implied or ambiguous. This includes:'
repository: cli/cli#i27861q
label: Documentation
language: Markdown
comments_count: 4
repository_stars: 47542
---

When documenting CLI commands, flags, or APIs, explicitly spell out all usage constraints rather than leaving them implied or ambiguous. This includes:

- Which arguments/flags are mutually exclusive and which can be combined (e.g., state clearly that `--body`/`--body-file` are alternatives to positional file/URL arguments and cannot be combined with them, and that `--version`, `--json`, and `--web` are all mutually exclusive with each other, not just pairwise).
- How ambiguous inputs are resolved, such as path resolution rules (e.g., "a filesystem path is either absolute or resolved relative to the current working directory where the command runs," verified against the actual implementation such as `filepath.Abs()` usage).
- Verify documented behavior against the current implementation/contract before publishing, and remove or update any description of legacy behavior that no longer applies (e.g., drop references to defaults or fallbacks that have been removed, and require explicit flags where defaults no longer exist).

Writing the usage line or prose without these clarifications forces readers to guess at valid combinations or resolution order, leading to misuse. Always cross-check documentation against source code behavior and update examples/usage lines to unambiguously reflect exclusivity, combinability, and resolution semantics.