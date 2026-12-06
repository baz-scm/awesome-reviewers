---
title: Preserve API backward compatibility
description: Public API methods, response types, and wire formats are contracts with
  external consumers; changing them in place breaks existing integrations even when
  the change seems minor. Treat any modification to an exported method's signature,
  return type, or response status/shape as a breaking change, and avoid making it
  directly on the existing method.
repository: hashicorp/vault#i27861marker20261205
label: API
language: Go
comments_count: 6
repository_stars: 36605
---

Public API methods, response types, and wire formats are contracts with external consumers; changing them in place breaks existing integrations even when the change seems minor. Treat any modification to an exported method's signature, return type, or response status/shape as a breaking change, and avoid making it directly on the existing method.

Instead:
- Add a new, clearly-named method for the new behavior and leave the original untouched (e.g. don't change `RegisterPlugin(i *RegisterPluginInput) error` to return `(*RegisterPluginResponse, error)`; add a separate method instead). Prefer descriptive names over version suffixes like `V2` (e.g. `RegisterPluginDetailed` rather than `RegisterPluginV2`), since numeric suffixes become confusing as more revisions appear.
- Watch for incidental behavior changes, such as an HTTP handler that used to return `nil` (yielding a 204) now returning a non-nil response (yielding a 200). If the old behavior must be preserved for existing callers, branch explicitly:
```go
if len(resp.Warnings) == 0 {
    return nil, nil
}
return &resp, nil
```
and make sure any client decoding logic accounts for both status codes.
- When adding new fields to shared response structs, consider how they serialize. Fields that are conditionally populated (e.g. only set by an intermediary cache) should typically be excluded from JSON entirely (`json:"-"`) rather than using `omitempty`, since `omitempty` still serializes the field whenever it's non-zero, causing it to intermittently appear in client-facing payloads and surprise consumers who don't expect it.
- When adding new parameters to existing helper functions used across many call sites (e.g. a new `group` argument), prefer introducing a new function with the explicit parameter and have the old function delegate to it with a sensible default, rather than overloading the existing function with a variadic parameter that implies support it doesn't actually have. If a variadic parameter is unavoidable for compatibility, document clearly that only a single value is honored.

In short: grow the API by addition, not by mutation—new methods, new fields, and new parameters should be introduced alongside existing ones to avoid silently breaking compatibility for current consumers.</description>
</invoke>
