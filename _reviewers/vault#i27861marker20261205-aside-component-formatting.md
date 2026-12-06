---
title: Aside component formatting
description: 'Maintain consistent and accurate formatting for documentation callouts
  and structural components written in MDX/Markdown.


  Specifically:


  1. **Whitespace around components**: Always include a blank line before and after
  custom JSX/MDX tags such as `<Note>`, `<Tip>`, `<Warning>`, `<Tabs>`, and `<Tab>`.
  Without this whitespace, the Markdown parser will not...'
repository: hashicorp/vault#i27861marker20261205
label: Documentation
language: Other
comments_count: 6
repository_stars: 36605
---

Maintain consistent and accurate formatting for documentation callouts and structural components written in MDX/Markdown.

Specifically:

1. **Whitespace around components**: Always include a blank line before and after custom JSX/MDX tags such as `<Note>`, `<Tip>`, `<Warning>`, `<Tabs>`, and `<Tab>`. Without this whitespace, the Markdown parser will not process nested Markdown (lists, links, code blocks) inside the component, and content can render incorrectly (e.g., as a raw code block).
2. **Semantic component choice**: Match the aside type to its purpose. Use `<Tip>` only for optional, "nice to have" information. Use `<Note>` for required or important information, such as permission or configuration prerequisites. Use `<Warning>` for critical, breaking, or deprecation-related information.
3. **Avoid stacking asides**: Don't place multiple callout boxes back-to-back unless each serves a distinct structural purpose (e.g., a beta tag alongside an enterprise-only tag). If a note is subordinate to an adjacent, more critical warning, fold that information into the surrounding prose instead of adding another box.

Example of correct formatting:

```mdx
<Note>

Paths that do not exist or have no capabilities return `deny` in the response.

</Note>
```

Following this standard prevents rendering bugs, preserves a meaningful visual hierarchy between notes/tips/warnings, and keeps pages from overwhelming readers with redundant callouts.</description>
</invoke>
