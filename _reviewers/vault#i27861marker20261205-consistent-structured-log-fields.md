---
title: Consistent structured log fields
description: Keep log entries consistent and semantically accurate across the codebase.
  Always log errors at the `Error` level (not `Info` or other levels) so error visibility
  is uniform throughout the system. When adding structured log fields (key/value pairs),
  choose field names that genuinely describe the data being logged rather than borrowing
  terminology from...
repository: hashicorp/vault#i27861marker20261205
label: Logging
language: Go
comments_count: 3
repository_stars: 36605
---

Keep log entries consistent and semantically accurate across the codebase. Always log errors at the `Error` level (not `Info` or other levels) so error visibility is uniform throughout the system. When adding structured log fields (key/value pairs), choose field names that genuinely describe the data being logged rather than borrowing terminology from another subsystem's internal model—doing so leaks that subsystem's implementation details and breaks if its format changes. For example, don't label a value as "rotationID" just because a different component (e.g., the rotation manager) uses that term; if the value is actually a request path or resource name, log it as "path" or "name" instead:

```go
// Bad: leaks rotation-manager concept and may not actually be a rotationID
b.Logger().Error("failed to rotate root credential", "rotationID", req.Path, "err", err.Error())

// Good: field name matches the actual data
b.Logger().Error("failed to rotate root credential", "path", req.Path, "err", err.Error())
```

If multiple components log similar information using different underlying concepts, prefer the most accurate local field name over forcing cross-component consistency; this keeps logs honest and resilient to future refactors.</description>
</invoke>
