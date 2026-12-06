---
title: Favor readable, idiomatic code
description: Write code that is easy to scan and reason about by preferring simple,
  idiomatic constructs over manually reimplemented logic, and by keeping complex logic
  in the layer best suited for it (JS/TS over templates).
repository: hashicorp/vault#i27861marker20261205
label: Code Style
language: Other
comments_count: 8
repository_stars: 36605
---

Write code that is easy to scan and reason about by preferring simple, idiomatic constructs over manually reimplemented logic, and by keeping complex logic in the layer best suited for it (JS/TS over templates).

- Move non-trivial conditional or computed logic out of templates and into component getters/functions. Templates should stay declarative; if a `.hbs` file needs nested `if`/`eq`/`concat` helpers to compute a value, extract that into a JS method or computed property instead:
  ```ts
  // component.ts
  get tooltipText() {
    const displayData = engineDisplayData(this.backend.type);
    if (!displayData) return 'Unsupported engine type.';
    return this.backend.isSupportedBackend ? displayData.displayName : 'Externally mounted plugin.';
  }
  ```
  ```hbs
  <Hds::TooltipButton @text={{this.tooltipText}} />
  ```

- Use framework/language idioms instead of manual equivalents when they exist. For example, in Ember templates an empty array is falsy, so prefer `{{#if @model.snapshots.length}}` over `{{#if (eq @model.snapshots.length 0)}}` with an inverted branch.

- Prefer positive, affirmative conditions over negated ones for readability (e.g., use `-n "$var"` instead of `[[ ! -z "$var" ]]`), and use the simplest adequate syntax (single brackets `[ ]` unless double brackets are specifically needed).

- Reuse existing dynamic patterns (e.g., Ember's `get`/`hash` helpers) so new fields or query params are supported automatically rather than hardcoding each case, as long as it doesn't sacrifice clarity.

- Always quote variables in shell scripts, especially when interpolated into strings or URLs, to avoid globbing/word-splitting issues (`"https://example.com/${version}/file.zip"`).

Applying these practices keeps templates and scripts concise, reduces duplicated logic, and makes behavior easier to verify and test.