---
title: Fail-closed credential resolution
description: Authentication and account-resolution code must fail closed whenever
  a credential, scope binding, or target cannot be unambiguously and verifiably resolved.
  Never silently fall back to a different account, host, or repository just because
  the intended one could not be confirmed — surface an explicit, actionable error
  instead.
repository: cli/cli#i27861q
label: Security
language: Go
comments_count: 8
repository_stars: 47542
---

Authentication and account-resolution code must fail closed whenever a credential, scope binding, or target cannot be unambiguously and verifiably resolved. Never silently fall back to a different account, host, or repository just because the intended one could not be confirmed — surface an explicit, actionable error instead.

Concretely:
- When an explicit selection (`--account`, `GH_ACCOUNT`, `GH_USER`, a persistent repo/directory binding) names a credential, verify it is actually logged in and the stored token is still readable before using it. If it isn't, return a typed error (e.g. `AccountNotFoundError`, `BoundAccountMissingError`) rather than quietly reusing the global active account or an unrelated stored token.
- Treat known/built-in hosts as "known" independently of whether a credential happens to be present, so a missing selection reports "account not logged in" instead of being misclassified as an anonymous/unknown host.
- Keep credential-lookup order (env token → per-user config → per-user keyring → legacy/unkeyed fallback) identical across every code path that resolves a credential (login activation, `ActiveToken`, `TokenForUser`, explain/diagnostic tooling). Divergent orders create silent, hard-to-reproduce differences in which token wins.
- When switching or refreshing credentials, remove stale/alternate-form records for the same user (e.g. a leftover refreshable token after switching to a non-expiring one) so no two representations of "the active credential" can disagree about which one is current.
- Classify storage/refresh errors precisely: distinguish an expired access token from an expired refresh token, and distinguish a transient/malformed refresh response from a definite local-storage failure, so a token already revoked remotely with a valid local refresh token is still renewed, while a genuinely broken local credential causes resolution to fail rather than returning an empty token or dropping scopes.
- When an operation targets ambiguous infrastructure (e.g. multiple git remotes with no explicit `--repo`), refuse to silently guess in non-interactive contexts — error out with guidance on how to disambiguate, rather than risk applying a secret, variable, or write operation to the wrong repository.

Example of the pattern to apply:
```go
matched, ok := matchSavedUser(auth.UsersForHost(host), scopeMatch.Account)
if !ok {
    // Fail closed: do not fall back to the active account.
    return Resolution{}, &BoundAccountMissingError{
        Host: host, Account: scopeMatch.Account, Identity: scopeMatch.Identity,
    }
}
```