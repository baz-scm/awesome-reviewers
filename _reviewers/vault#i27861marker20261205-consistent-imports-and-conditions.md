---
title: Consistent imports and conditions
description: 'Favor clear, consistent, and reusable patterns over ad-hoc or duplicated
  code. Specifically:


  1. **Import paths**: Use root-relative import paths (e.g., `vault/tests/helpers/general-selectors`)
  instead of relative paths (`../helpers/general-selectors`) whenever possible. Root-relative
  paths are clearer, more consistent across files, easier to maintain when...'
repository: hashicorp/vault#i27861marker20261205
label: Code Style
language: JavaScript
comments_count: 4
repository_stars: 36605
---

Favor clear, consistent, and reusable patterns over ad-hoc or duplicated code. Specifically:

1. **Import paths**: Use root-relative import paths (e.g., `vault/tests/helpers/general-selectors`) instead of relative paths (`../helpers/general-selectors`) whenever possible. Root-relative paths are clearer, more consistent across files, easier to maintain when files move, and are better supported by IDE autocompletion.

```js
// Preferred
import { GENERAL } from 'vault/tests/helpers/general-selectors';

// Avoid
import { GENERAL } from '../helpers/general-selectors';
```

2. **Positive over negative conditions**: When filtering or branching logic, prefer checking for a positive condition rather than its negation, as this is easier to read and reason about.

```js
// Preferred
ALL_ENGINES.filter((engine) => engine.mountType.includes('auth') && !engine.requiresEnterprise);

// Avoid
ALL_ENGINES.filter((engine) => engine.mountType !== 'secret' && !engine.requiresEnterprise);
```

3. **Reuse existing utilities/constants**: Before hardcoding strings or reimplementing logic inline, check if an existing shared util, constant, or helper (e.g., `keys.js`, `engines-display-data`) already covers the need. This keeps behavior consistent and avoids scattering duplicate literals or logic across the codebase.

```js
// Preferred
import { ENTER, SPACE } from 'vault/utils/keys';
if (e.key === ENTER || e.key === SPACE) { ... }

// Avoid
if (e.key === 'Enter' || e.key === ' ') { ... }
```

Applying these conventions consistently improves readability, reduces duplication, and makes the codebase easier to navigate and maintain.