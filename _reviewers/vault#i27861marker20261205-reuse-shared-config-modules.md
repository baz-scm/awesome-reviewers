---
title: Reuse shared config modules
description: Avoid duplicating environment-setup or package-installation logic across
  scripts; instead, call existing shared modules (e.g., `install_packages`) that already
  handle repo setup and installation for different distros. This keeps installation
  behavior consistent, reduces maintenance burden, and avoids drift between scripts
  that do the same thing differently...
repository: hashicorp/vault#i27861marker20261205
label: Configurations
language: Shell
comments_count: 4
repository_stars: 36605
---

Avoid duplicating environment-setup or package-installation logic across scripts; instead, call existing shared modules (e.g., `install_packages`) that already handle repo setup and installation for different distros. This keeps installation behavior consistent, reduces maintenance burden, and avoids drift between scripts that do the same thing differently (e.g., one script curl-bashing Docker while another properly configures distro package mirrors).

Additionally, never hardcode environment-specific values such as ports, versions, or IP addresses directly in scripts. These should be passed in as environment variables set by the caller, so the script remains reusable across different environments and configurations.

Example of what to avoid:
```bash
# Bad: hardcoded port and duplicated install logic
CONTAINER_CMD="sudo docker"
$CONTAINER_CMD run -d --name openldap -p 636:636 ...

case "$DISTRO" in
  "ubuntu")
    sudo apt update -y
    sudo apt install apt-transport-https ca-certificates curl -y
    curl -fsSL https://get.docker.com | sudo sh
    ;;
esac
```

Example of preferred approach:
```bash
[[ -z "$LDAP_PORT" ]] && fail "LDAP_PORT env variable has not been set"
$CONTAINER_CMD run -d --name openldap -p "${LDAP_PORT}:${LDAP_PORT}" ...

# Reuse existing install_packages module instead of reimplementing per-distro logic
call_module "install_packages" --packages docker
```

Before writing new install/config logic in a script, check whether an existing module already provides it, and prefer passing configuration (ports, versions, paths) via environment variables over hardcoding.