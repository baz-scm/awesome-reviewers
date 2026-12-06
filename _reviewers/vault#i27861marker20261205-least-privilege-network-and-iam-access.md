---
title: Least-privilege network and IAM access
description: 'Infrastructure code (security groups, ingress rules, IAM policies) must
  follow the principle of least privilege: grant only the minimal access required,
  and never introduce overly broad rules that expose resources beyond their intended
  scope.'
repository: hashicorp/vault#i27861marker20261205
label: Security
language: Terraform
comments_count: 4
repository_stars: 36605
---

Infrastructure code (security groups, ingress rules, IAM policies) must follow the principle of least privilege: grant only the minimal access required, and never introduce overly broad rules that expose resources beyond their intended scope.

For network ingress, avoid hardcoding open ports or wide CIDR ranges for every target. Use explicit, configurable variables (e.g., a `ports_ingress` variable) so access can be scoped per-service rather than opened for all targets by default. Double-check CIDR math and avoid accidental full-exposure ranges — for example, a change like:
```hcl
cidr_blocks = flatten([
  formatlist("%s/32", data.enos_environment.localhost.public_ipv4_addresses),
  join(",", data.aws_vpc.vpc.cidr_block_associations.*.cidr_block),
  formatlist("%s/32", var.ssh_allow_ips),
  formatlist("%s/0", var.ssh_allow_ips) # BUG: opens the port to every address on the internet
])
```
is a critical vulnerability and must be caught in review. SSH (and other administrative) access should be restricted to internal nodes and the specific runner/CI executor, never opened to arbitrary or `0.0.0.0` ranges.

The same least-privilege mindset applies to IAM policies: only add the specific actions required (e.g., `iam:DeleteUserPermissionsBoundary`) and verify the change is applied consistently across all relevant environments (e.g., both `vault_ci` and `vault_enterprise_ci`) so that no environment is left with excessive or inconsistent permissions. When adding new permissions or ingress rules, document why they are needed and confirm the minimal scope was tested successfully before merging.