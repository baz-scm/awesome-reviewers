---
title: Enforce boundary security checks
description: When data crosses a trust boundary (server-to-client serialization, deserialization
  of untrusted payloads, forwarding values between responses), apply security checks
  at every point the data is produced, forwarded, or traversed — not just on the primary/obvious
  code path. Taint checks, for example, must run on every branch that can emit a value
  to the...
repository: facebook/react#probe
label: Security
language: JavaScript
comments_count: 3
repository_stars: 251678
---

When data crosses a trust boundary (server-to-client serialization, deserialization of untrusted payloads, forwarding values between responses), apply security checks at every point the data is produced, forwarded, or traversed — not just on the primary/obvious code path. Taint checks, for example, must run on every branch that can emit a value to the client, including "decoded" or "forwarded" values that reuse data from another response, and should be re-checked at write-out time to catch values tainted after they were first captured. Relying on a single check early in the pipeline is not sufficient, since edge cases (early returns, alternate code paths, re-use of cached data) can bypass it.

Similarly, when walking or resolving properties on objects built from untrusted/serialized input, never trust `in` or direct property access alone — guard with `hasOwnProperty` (or equivalent) before drilling into a key, or better, construct the objects with a `null` prototype so prototype-chain properties simply don't exist to be reached. This prevents prototype-pollution-style gadgets where an attacker-controlled payload accesses properties that were never created by the parser.

Example pattern for safe property traversal on untrusted objects:

```js
// Avoid trusting any property access on objects built from untrusted data.
if (typeof value === 'object' && hasOwnProperty.call(value, name)) {
  value = value[name];
}
// Or construct such objects with Object.create(null) so no inherited
// properties exist to be traversed at all.
```

Treat security-relevant checks (taint validation, prototype safety, input validation) as something that must be applied uniformly and redundantly across all code paths that handle untrusted or sensitive data, rather than a single gate that can be bypassed by an alternate branch.</description>
</invoke>
