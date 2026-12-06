---
title: Support IPv4/IPv6 dual-stack
description: Networking code must not assume an IPv4-only environment. Many modules
  hardcode use of `public_ip` or build CIDR/exclude lists based on string inspection
  (e.g. regex-checking for `:` to guess IPv6), which silently breaks in IPv6 or dual-stack
  scenarios. Instead, explicitly propagate the address family/version through the
  module graph (e.g. pass around...
repository: hashicorp/vault#i27861marker20261205
label: Networking
language: Terraform
comments_count: 3
repository_stars: 36605
---

Networking code must not assume an IPv4-only environment. Many modules hardcode use of `public_ip` or build CIDR/exclude lists based on string inspection (e.g. regex-checking for `:` to guess IPv6), which silently breaks in IPv6 or dual-stack scenarios. Instead, explicitly propagate the address family/version through the module graph (e.g. pass around `hosts` objects and an `ip_version` variable, similar to `target_ec2_instances` outputs and `create_vpc` variables) and use that to select the correct address or CIDR, rather than inferring it from implicit host state or string patterns.

When writing or reviewing test infrastructure and networking modules:
- Avoid relying on a single address field (like `public_ip`) that is only valid for one protocol family; thread through both address and its `ip_version`/family indicator.
- Avoid deriving network assumptions (e.g. VPC subnet CIDR) implicitly from a single host's IP; prefer an explicit CIDR/network variable or derive it consistently from authoritative host/network data.
- When adding test coverage for IP-dependent behavior, exercise both IPv4 and IPv6 paths (e.g. randomly select between an IPv4 and IPv6 test address the same way other test parameters are randomized) so dual-stack regressions are caught early.

Example of passing explicit version info instead of assuming IPv4:
```hcl
locals {
  ip_address = var.ip_version == 6 ? var.hosts[0].ipv6 : var.hosts[0].public_ip
}
```
This keeps networking logic correct and portable across IPv4-only, IPv6-only, and dual-stack deployments.</description>
</invoke>
