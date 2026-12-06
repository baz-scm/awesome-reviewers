---
title: Canonicalize identifiers before security checks
description: When performing security-sensitive comparisons—such as verifying that
  a file path stays within a trusted boundary, or selecting a cryptographic key for
  signing—always resolve inputs to their canonical, unambiguous form before making
  trust decisions. Simple string or identity comparisons can be bypassed or misapplied
  if the underlying resource can be aliased.
repository: cli/cli#i27861q
label: Security
language: Other
comments_count: 2
repository_stars: 47542
---

When performing security-sensitive comparisons—such as verifying that a file path stays within a trusted boundary, or selecting a cryptographic key for signing—always resolve inputs to their canonical, unambiguous form before making trust decisions. Simple string or identity comparisons can be bypassed or misapplied if the underlying resource can be aliased.

For filesystem path checks, resolve symbolic links, junctions, and reparse points along the entire path (not just the final component) to their real target before comparing against the repository or sandbox root. A naive prefix comparison on the literal path string can be defeated by a symlink pointing outside the trusted directory:

```powershell
# Bad: compares the literal path, which can be a symlink escaping the repo root
if ($candidate.StartsWith($repoPrefix, $comparison)) { ... }

# Good: resolve every path component (including symlinks/junctions) to its
# final real target before comparing against the repo root
$realCandidate = Resolve-FinalTarget $candidate
if ($realCandidate.StartsWith($repoPrefix, $comparison)) {
    throw "Generated media must be outside the repository: $realCandidate"
}
```

Similarly, when selecting a cryptographic key (e.g., for GPG signing), do not rely on a human-readable identity (name/email) that may be shared by multiple keys. Use the unique key fingerprint to guarantee the exact intended key is used:

```
# Bad: ambiguous if multiple keys share this identity
%_gpg_name GitHub CLI <opensource+cli@github.com>

# Good: unambiguous reference to the exact key
%_gpg_name 2C6106201985B60E6C7AC87323F3D4EA75716059
```

Applying this standard prevents path-traversal/sandbox-escape vulnerabilities and avoids accidental use of the wrong signing key when identities collide.</description>
