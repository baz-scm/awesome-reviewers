---
title: Semantic, unambiguous naming
description: 'Names for variables, fields, types, and methods must accurately describe
  what they represent or do, not an implementation detail or a partial truth that
  could mislead a reader. Before naming or renaming an identifier, ask: does this
  name still make sense in every case it''s used, and does it match the scope it actually
  applies to?'
repository: cli/cli#i27861q
label: Naming Conventions
language: Go
comments_count: 6
repository_stars: 47542
---

Names for variables, fields, types, and methods must accurately describe what they represent or do, not an implementation detail or a partial truth that could mislead a reader. Before naming or renaming an identifier, ask: does this name still make sense in every case it's used, and does it match the scope it actually applies to?

Apply these checks:
- Avoid names that imply behavior that doesn't always hold. A flag named `codespacesKeyPair` is better than `autoGenerateKeys` if the code sometimes reuses an existing key instead of generating one.
- Keep acronym vs. full-word usage consistent with sibling identifiers already in the codebase (e.g. prefer `PullRequestRefs` over `PRRefs` if `api.PullRequest` is the established convention), and apply the same decision to closely related types (`PRFinder` too).
- Narrow a name to match its real scope. If a field is only used by one sub-feature (e.g. issue search), name it accordingly (`IssueSearchType` rather than the generic `SearchType`) and document any easily-confused distinctions in a comment.
- When two or more similar fields coexist on the same struct, pick names that make their difference unmistakable instead of relying on a comment to disambiguate, e.g. prefer `LocalBranch`/`RemoteBranch` over `Local`/`Branch`.
- Keep naming parallel across a cluster of related types/fields representing the same concept at different layers (e.g. don't mix `agentInfo.id`, `hostIDs`, and `AgentHost` for what is conceptually the same "agent host ID" — settle on one consistent name, such as `agentHostID`/`agentHostIDs`, everywhere it appears).

Example of tightening scope and removing ambiguity:
```go
// Before: too generic, and comment is needed to avoid confusion
type Query struct {
    SearchType string // only applies to issue search
}

// After: name reflects actual scope, no explanatory comment needed
type Query struct {
    // IssueSearchType selects the issue search backend ("semantic" or
    // "hybrid"); independent of advanced issue search.
    IssueSearchType string
}
```
When in doubt, raise the naming question explicitly in review rather than merging an ambiguous or inconsistent name — it is cheaper to rename early than after the identifier spreads through the codebase.</description>
</invoke>
