---
title: Centralize shared configuration values
description: Avoid hardcoding or duplicating configuration values (ports, versions,
  CIDRs, etc.) across modules and scenario steps. Instead, define them once in a shared
  global location (e.g., `enos-globals.hcl`) and reference that single source everywhere
  it's needed, so updates propagate consistently and drift is avoided.
repository: hashicorp/vault#i27861marker20261205
label: Configurations
language: Terraform
comments_count: 5
repository_stars: 36605
---

Avoid hardcoding or duplicating configuration values (ports, versions, CIDRs, etc.) across modules and scenario steps. Instead, define them once in a shared global location (e.g., `enos-globals.hcl`) and reference that single source everywhere it's needed, so updates propagate consistently and drift is avoided.

Specifically:
- Do not set default values for inputs that should be derived from another module's output (e.g., CIDR blocks from `create_vpc`); omit the default so the caller is forced to pass the real value, catching wiring mistakes early.
- Do not re-declare "magic" values like LDAP ports (389/636) as local constants inside a module; expose them as variables and default them to the shared `global.ports` map, or require callers to pass them in explicitly.
- When a global value (e.g., `global.ports`) is already automatically applied to all targets, don't override it locally with a duplicated/hardcoded value unless there's a genuine need to deviate.
- If a value (e.g., `ldap_version`) is repeated across multiple scenario steps, promote it to a `global` or set it as a module default instead of copy-pasting the literal in each step.

Example (preferred):
```hcl
variable "ldap_port" {
  type    = string
  default = global.ports.ldap
}
```
instead of:
```hcl
locals {
  ldap_server = {
    port = "389"
  }
}
```

This keeps configuration consistent, reduces the risk of mismatched values between environments/modules, and makes it easy to update shared settings in one place.</description>
</invoke>
