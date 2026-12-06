---
title: Semantic, consistent identifier naming
description: Names must accurately reflect both the purpose and the underlying type/structure
  of what they represent, and should follow established conventions already used elsewhere
  in the codebase.
repository: hashicorp/vault#i27861marker20261205
label: Naming Conventions
language: Terraform
comments_count: 4
repository_stars: 36605
---

Names must accurately reflect both the purpose and the underlying type/structure of what they represent, and should follow established conventions already used elsewhere in the codebase.

- Avoid redundant or "stuttering" prefixes/suffixes when context is already implied by the enclosing module, file, or scope. For example, inside a `read` module, prefer `var.enabled` over `var.verify_read_ldap_secrets_engine`; let the module path carry that context instead of repeating it in every variable name.
- Avoid overly generic names that can be confused with similarly named but semantically different concepts (e.g., `create_test_servers` vs `create_test_servers_target`). Choose names specific enough to disambiguate distinct purposes, following existing naming patterns (e.g., `create_external_integration_target` vs `set_up_external_integration_target`).
- Respect established type conventions implied by a name. If the codebase has standardized on a `host` object (containing private IPv4, public IPv4, and IPv6 fields) to represent a target machine, any variable named `*_host` should be that structured object, not a bare IP string:

```hcl
# Bad: name implies a host object but is actually just an IP string
variables {
  ldap_host = step.set_up_external_integration_target.state.ldap.ip_address
}

# Good: name matches the actual host object type
variables {
  ldap_host = step.set_up_external_integration_target.state.ldap.host
}
```

When introducing a new identifier, check whether an existing convention (object type, prefix/suffix pattern, or naming scheme) already applies, and reuse it rather than inventing an ad-hoc or overly literal name.