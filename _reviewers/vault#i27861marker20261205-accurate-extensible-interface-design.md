---
title: Accurate, extensible interface design
description: When designing or documenting an interface—whether a REST endpoint or
  a reusable component—verify that the described behavior matches the actual semantics,
  and favor parameterization over hardcoded, single-purpose implementations.
repository: hashicorp/vault#i27861marker20261205
label: API
language: Other
comments_count: 3
repository_stars: 36605
---

When designing or documenting an interface—whether a REST endpoint or a reusable component—verify that the described behavior matches the actual semantics, and favor parameterization over hardcoded, single-purpose implementations.

For API documentation, confirm the HTTP verb and endpoint path actually match the operation being described (e.g., don't document a `LIST`-style command as hitting a `POST` endpoint; link to the real corresponding endpoint such as `/sys/capabilities`, `/sys/capabilities-self`, `/sys/capabilities-accessor` rather than a copy-pasted `CreateToken` reference).

For component/client interfaces, avoid baking in content or behavior that will differ across call sites. Expose the varying pieces as arguments so the interface can be reused:

```hbs
{{! Instead of a page-level template hardcoding a shared header: }}
<Recovery::Page::Header />

{{! Pass the parts that vary per route/page as args: }}
<Recovery::Page::Header @title="Upload Snapshot" @breadcrumbs={{this.breadcrumbs}} />
```

Similarly, when adding new attributes/options to a shared component (e.g., `characterLimit` on a form field), think ahead about related, commonly-paired capabilities (like displaying a character count) so the interface anticipates real consumer needs rather than requiring repeated rework. Always double-check generated or copy-pasted endpoint references and interface contracts before merging.