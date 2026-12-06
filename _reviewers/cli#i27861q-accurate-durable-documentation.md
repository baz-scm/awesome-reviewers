---
title: Accurate, durable documentation
description: 'Documentation (help text, command examples, and code comments) must
  match actual current behavior and remain correct as the code evolves. Before writing
  or reviewing docs:'
repository: cli/cli#i27861q
label: Documentation
language: Go
comments_count: 23
repository_stars: 47542
---

Documentation (help text, command examples, and code comments) must match actual current behavior and remain correct as the code evolves. Before writing or reviewing docs:

1. Verify against real behavior. Don't describe what a setting "should" do—check the code path. For example, a config description must match what the code actually honors (e.g. if a setting is ignored during refresh, say it only applies at login, not "login and refresh").

2. Document edge cases and defaults explicitly, since these are exactly what users/readers need and won't infer on their own: partial-failure behavior ("if some attachments fail to upload, the item is still created/updated with the ones that succeeded, and the command exits non-zero but still prints the URL"), what happens by default ("by default the current version is shown"), and how flags interact or combine (show repeated-flag usage with a concrete example rather than annotations like "(repeatable)").

3. Avoid hardcoding volatile specifics that will drift: version thresholds (e.g. "GHES 3.18+"), exact numeric limits (e.g. "up to 100 results"), or enumerated host lists. These become stale or incomplete and create a maintenance burden. Prefer qualitative language or a link to the authoritative external docs instead.

4. Keep comments self-contained and local. Don't reference a distant table, row, or type that isn't visible nearby ("the four cells of the image column") — either name what's being referenced explicitly or restate the context inline. Avoid TODOs or comments pointing at code/APIs that don't exist yet in the current state of the stack.

5. Prefer removing a comment over keeping one likely to go stale (e.g., a package-level comment enumerating responsibilities that will keep changing) — only comment what's stable enough to maintain.

6. Flag footguns explicitly in doc comments for misuse-prone APIs (e.g., "DisplayURL must not be used to print a clickable URL; print the URL string directly instead").

Example showing the edge-case/documentation pattern to follow:
```go
Long: heredoc.Docf(`
	Use %[1]s--attach%[1]s to upload an image or video. The attachment is appended to
	the body...

	If some attachments upload and others fail, the issue is still created with the
	ones that succeeded. The command then exits with a non-zero status, but the new
	issue's URL is still printed to stdout.
`, "`"),
Example: heredoc.Doc(`
	$ gh issue create --attach './login.png#The login error state'
	$ gh issue create --attach ./before.png --attach ./after.png
`),
```</description>
</invoke>
