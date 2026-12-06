---
title: MDX component formatting
description: When embedding JSX-style components (`<Note>`, `<Tip>`, `<Warning>`,
  `<Tabs>`, `<Tab>`, `<EnterpriseAlert>`, etc.) in MDX docs, always surround them
  with blank lines so the markdown parser correctly interprets the enclosed content;
  otherwise paragraphs can render as code blocks, inline HTML tags fail to parse,
  and nested markdown lists lose their structure...
repository: hashicorp/vault#i27861q
label: Documentation
language: Other
comments_count: 6
repository_stars: 36605
---

When embedding JSX-style components (`<Note>`, `<Tip>`, `<Warning>`, `<Tabs>`, `<Tab>`, `<EnterpriseAlert>`, etc.) in MDX docs, always surround them with blank lines so the markdown parser correctly interprets the enclosed content; otherwise paragraphs can render as code blocks, inline HTML tags fail to parse, and nested markdown lists lose their structure or get grouped incorrectly. For example:

```mdx
<Note>

Paths that do not exist or have no capabilities return `deny` in the response.

</Note>
```

and inside tabs/lists:

```mdx
<Tab heading="Related concepts">

- [Filtering](/vault/docs/concepts/filtering)

</Tab>
```

Additionally, choose the semantically correct aside: use `<Note>` for information required to use a feature correctly (e.g., required permissions) and reserve `<Tip>` for genuinely optional, convenience information. Avoid stacking multiple asides back-to-back on the same topic — when a `<Warning>` and a `<Note>` both apply to the same concept, fold the less critical one into the surrounding prose instead of adding another aside block. If a parameter list needs a qualifying note (e.g., "these fields are optional"), attach that note inline to each affected item or move the general note to its own paragraph/list rather than letting indentation ambiguously group unrelated bullet points.