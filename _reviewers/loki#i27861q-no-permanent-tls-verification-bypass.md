---
title: No permanent TLS verification bypass
description: 'Do not disable TLS certificate/hostname verification (e.g., `tls_insecure_skip_verify:
  true`) as a permanent or accepted design choice, even if mutual TLS still authenticates
  the client side. Skipping server certificate verification weakens the security guarantees
  of encrypted channels and should never be documented as a mere "drawback" to live
  with. If...'
repository: grafana/loki#i27861q
label: Security
language: Markdown
comments_count: 1
repository_stars: 29364
---

Do not disable TLS certificate/hostname verification (e.g., `tls_insecure_skip_verify: true`) as a permanent or accepted design choice, even if mutual TLS still authenticates the client side. Skipping server certificate verification weakens the security guarantees of encrypted channels and should never be documented as a mere "drawback" to live with. If such a workaround is used temporarily (e.g., during a PoC) because proper certificate issuance for a given endpoint (such as per-pod or per-connection certs) is out of scope, it must be explicitly captured as a required follow-up fix in a "changes needed" or "known issues" section with a concrete remediation plan (e.g., extending the certificate manager to issue the right certs), not left as a shipped limitation. Before any production rollout, replace the bypass with correct certificate validation so both client and server identities are verified end-to-end.