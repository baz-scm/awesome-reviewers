---
title: Use centralized GENERAL selectors
description: Avoid defining one-off, local selector constants or using the deprecated
  `ember-cli-page-object` pattern in test files. Instead, prefer the shared `GENERAL`
  selectors module (`vault/tests/helpers/general-selectors`) for common UI elements
  like inputs, validation errors, toggle groups, and code editors. This keeps selectors
  consistent across the suite,...
repository: hashicorp/vault#i27861marker20261205
label: Testing
language: JavaScript
comments_count: 7
repository_stars: 36605
---

Avoid defining one-off, local selector constants or using the deprecated `ember-cli-page-object` pattern in test files. Instead, prefer the shared `GENERAL` selectors module (`vault/tests/helpers/general-selectors`) for common UI elements like inputs, validation errors, toggle groups, and code editors. This keeps selectors consistent across the suite, reduces duplication, and makes refactors (e.g. markup/class changes) require updates in only one place.

When writing or updating a test, first check if a selector already exists in `GENERAL` before adding a custom one. If a reusable selector is missing, consider adding it to `GENERAL` rather than defining it locally.

Example:
```js
// Avoid
const selectors = {
  csrInput: '[data-test-input="csr"]',
  fieldError: '[data-test-inline-alert]',
  toggleGroup: (group) => `[data-test-toggle-group="${group}"]`,
};

// Prefer
import { GENERAL } from 'vault/tests/helpers/general-selectors';

assert.dom(GENERAL.fieldByAttr('csr')).exists();
assert.dom(GENERAL.validationErrorByAttr('csr')).hasText('CSR is required.');
assert.dom(GENERAL.toggleGroup('options')).exists();
```

Similarly, do not introduce new usages of `ember-cli-page-object`; it has been intentionally phased out in favor of plain DOM selectors and test helpers, which are more intuitive and have fewer edge cases.