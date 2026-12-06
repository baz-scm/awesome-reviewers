---
title: Consistent API client usage
description: All REST and GraphQL calls should go through the project's shared `api.Client`
  (constructed via `api.NewClientFromHTTP`), rather than instantiating raw `http.Client`
  or `graphql.Client` instances in command code. Encapsulate GraphQL/REST mechanics
  (e.g. raw `Mutate`/`Query` calls, hand-built queries) behind purpose-built client
  methods such as...
repository: cli/cli#i27861q
label: API
language: Go
comments_count: 9
repository_stars: 47542
---

All REST and GraphQL calls should go through the project's shared `api.Client` (constructed via `api.NewClientFromHTTP`), rather than instantiating raw `http.Client` or `graphql.Client` instances in command code. Encapsulate GraphQL/REST mechanics (e.g. raw `Mutate`/`Query` calls, hand-built queries) behind purpose-built client methods such as `client.LinkProjectToRepository(projectID, repoID)` instead of letting callers build and send queries themselves — this keeps the GQL/REST implementation detail out of command logic and makes it mockable/testable.

When designing a client function's signature, pass exactly the data it needs rather than reusing whatever object the caller happens to have on hand. For example, a function that only needs a hostname to target the correct GraphQL/REST endpoint should take `hostname string`, not an unrelated `repo` argument whose host field gets reused as a side effect — that pattern breaks correctness for GitHub Enterprise Server installations and spreads implicit coupling across the codebase. Resolve the hostname explicitly (e.g. via `cfg.Authentication().DefaultHost()` or the relevant repo's host) and thread it through.

Where a vendored dependency (like `githubv4`) is missing types your feature needs, avoid building a local shadow/maintenance layer for those types as a long-term solution; prefer contributing the missing types upstream to the vendored package so client surfaces stay aligned across tooling. Local workarounds are acceptable only as a short-term stopgap with a tracked follow-up.

Finally, prefer strongly-typed GraphQL variables over hand-written string queries/mutations for new API methods, consistent with how most of the codebase already builds requests — this reduces the chance of malformed queries and keeps request construction type-safe.

Example of the preferred pattern:
```go
// Good: client owns the GraphQL mechanics and takes exactly what it needs
func (c *Client) LinkProjectToRepository(projectID, repoID string) (LinkResult, error) {
    var mutation struct { /* ... */ }
    variables := map[string]interface{}{"input": LinkProjectV2ToRepositoryInput{
        ProjectID: githubv4.ID(projectID),
        RepositoryID: githubv4.ID(repoID),
    }}
    return c.mutate(mutation, variables)
}

// Avoid: caller builds/sends the GraphQL request itself, and passes an
// unrelated repo just to get a hostname
func OrganizationTeam(c *Client, repo ghrepo.Interface, org, teamSlug string) (*Team, error) { ... }
// prefer: OrganizationTeam(c *Client, hostname, org, teamSlug string) (*Team, error)
```