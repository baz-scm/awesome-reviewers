---
title: Validate identity-based authorization templates
description: When implementing or documenting policies that use identity templating
  for authorization (e.g., restricting resource access based on claims from authentication
  methods like JWT), always use and verify the fully-qualified, accessor-scoped path
  rather than a generic shorthand. For example, `identity.entity.metadata.<key>` is
  not resolvable on its own; the...
repository: hashicorp/vault#i27861marker20261205
label: Security
language: Other
comments_count: 1
repository_stars: 36605
---

When implementing or documenting policies that use identity templating for authorization (e.g., restricting resource access based on claims from authentication methods like JWT), always use and verify the fully-qualified, accessor-scoped path rather than a generic shorthand. For example, `identity.entity.metadata.<key>` is not resolvable on its own; the correct form requires the specific auth method accessor, such as `identity.entity.aliases.<mount_accessor>.metadata.<key>` (where `<mount_accessor>` is obtained via `vault auth list`, e.g. `auth_jwt_106145ba`). Misconfigured or ambiguous templating in access-control policies can silently fail to restrict access as intended, creating a security gap. Any templated authorization rule must be covered by tests that confirm the resolved value matches the expected identity claim, and documentation/examples must reflect the verified, working syntax before merging.