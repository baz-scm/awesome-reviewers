---
title: Hermetic tests via indirection
description: 'Tests must never depend on, or leak into, the operator''s real machine
  state: the home directory, `~/.ssh/config`, global git config, XDG config/state
  directories, or ambient environment variables. Explicitly isolate these with helpers
  such as `git.IsolateConfig(t)`, `t.TempDir()`/`t.Chdir()`, injected translators/clocks,
  and by unsetting or scoping...'
repository: cli/cli#i27861q
label: Testing
language: Go
comments_count: 8
repository_stars: 47542
---

Tests must never depend on, or leak into, the operator's real machine state: the home directory, `~/.ssh/config`, global git config, XDG config/state directories, or ambient environment variables. Explicitly isolate these with helpers such as `git.IsolateConfig(t)`, `t.TempDir()`/`t.Chdir()`, injected translators/clocks, and by unsetting or scoping environment variables (`t.Setenv`) so a test passes identically on CI and on any developer's workstation, and leaves nothing behind afterward.

For code that calls directly into the OS (`os.Open`, `os.Stat`/`os.Lstat`, `os.CreateTemp`, keyring access, etc.), add a package-level function-variable seam so tests can stub success, failure, and edge-case inputs without touching a real file or external resource:

```go
// openFile is indirected so tests can stub file opening.
var openFile = os.Open

func upload(path string) error {
    f, err := openFile(path)
    ...
}
```

In a test:

```go
orig := openFile
t.Cleanup(func() { openFile = orig })
openFile = func(name string) (*os.File, error) {
    return nil, errors.New("disk full")
}
```

This keeps assertions deterministic (e.g., validating that a partial write is cleaned up, or that an `atomicfile.Write` failure never touches the destination) without real temp files, real git binaries, or real credential stores, and it lets tests exercise failure paths an OS can rarely be made to produce on demand.