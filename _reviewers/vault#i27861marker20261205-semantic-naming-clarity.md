---
title: Semantic naming clarity
description: 'Names for functions, types, and fields must accurately reflect what
  they actually do or represent, not just the first use case that motivated writing
  them. Before naming, ask: does this name describe the real behavior/content, or
  just one narrow scenario?'
repository: hashicorp/vault#i27861marker20261205
label: Naming Conventions
language: Go
comments_count: 3
repository_stars: 36605
---

Names for functions, types, and fields must accurately reflect what they actually do or represent, not just the first use case that motivated writing them. Before naming, ask: does this name describe the real behavior/content, or just one narrow scenario?

- If a function's implementation is generic (e.g., it extracts a list of strings from any response), avoid naming it after a specific use case (e.g., `TokenAccessors`). Prefer a name that reflects the general operation, such as `Keys` or `ExtractListOfStrings`, so future callers aren't misled into thinking it only works for that one case.

- When a struct or set of fields mixes multiple distinct concepts (e.g., fields for AppRole auth and Userpass auth living flat in the same struct), don't rely on a shared flat namespace that can cause confusion. Group related fields into clearly named, well-documented nested types, e.g.:

```go
type quickstartOptions struct {
    AppRole  AuthAppRole
    Userpass AuthUserpass
}

// AuthAppRole holds the data produced when quickstart enables AppRole auth.
type AuthAppRole struct {
    RoleID     string
    SecretID   string
    Policy     string
    PolicyName string
    RoleName   string
}

// AuthUserpass holds the data produced when quickstart enables Userpass auth.
type AuthUserpass struct {
    Username string
    Password string
}
```

This makes the purpose of each field unambiguous, prevents accidental misuse across unrelated concepts, and keeps the codebase self-documenting. Always prefer names (and type structure) that will stay accurate as the code evolves, rather than names tied to the original, narrower intent.