---
title: Mirror API data shapes
description: Client-side resources, models, and route/URL parameters should mirror
  the shape, naming, and types defined by the API contract as closely as possible.
  Avoid introducing early transformations (e.g., converting an API string field to
  a boolean) inside the core resource/model definition, since this creates implicit
  coupling that is easy to lose track of once...
repository: hashicorp/vault#i27861marker20261205
label: API
language: JavaScript
comments_count: 3
repository_stars: 36605
---

Client-side resources, models, and route/URL parameters should mirror the shape, naming, and types defined by the API contract as closely as possible. Avoid introducing early transformations (e.g., converting an API string field to a boolean) inside the core resource/model definition, since this creates implicit coupling that is easy to lose track of once centralized transform layers (like Ember Data transforms) are removed. Instead, keep the resource matching the API, and perform any UI-specific conversions only at the boundary—inside form classes (serialize/toJSON) or read views (deserialize)—where the mutation is explicit and localized.

For example, if the API's `listing_visibility` field is documented as a string (`"unauth"` / `"hidden"`), the resource should store it as-is:
```js
// resource
this.listingVisibility = data.listing_visibility; // string: 'unauth' | 'hidden'
```
and only convert it to a boolean where a UI component (e.g., a toggle) requires it:
```js
// form class toJSON()
toJSON() {
  return {
    ...this.data,
    listing_visibility: this.listingVisibility ? 'unauth' : 'hidden',
  };
}
```

The same principle applies to route/URL design: dynamic segments should use the same identifier name as the corresponding API parameter (e.g., `snapshot_id`) so that transitions and API calls stay consistent and self-documenting:
```js
this.route('snapshot', { path: '/:snapshot_id' });
// ...
this.router.transitionTo('recovery.snapshots.snapshot', snapshot_id);
```

Following this pattern reduces confusion when tracing data through the app, simplifies future refactors, and keeps client code resilient to changes in intermediate abstraction layers.