---
title: Minimize unnecessary effects
description: Prefer computing derived values during render over syncing them in a
  `useEffect`. Effects run after the browser paints, so using one to adjust state
  in response to a prop/data change (e.g. updating a selection after search results
  change) causes a visible flash of stale UI before the effect corrects it. When a
  value can be derived from props/state,...
repository: facebook/react#probe
label: React
language: JavaScript
comments_count: 7
repository_stars: 251678
---

Prefer computing derived values during render over syncing them in a `useEffect`. Effects run after the browser paints, so using one to adjust state in response to a prop/data change (e.g. updating a selection after search results change) causes a visible flash of stale UI before the effect corrects it. When a value can be derived from props/state, calculate it directly in the render body (or via `useMemo`), and when you need the "previous value" comparison pattern to reset derived state on a prop change, store the previous value in `useState` and update it during render — never write to a `ref` during render, since that is unsafe and untracked by React. Reserve `useEffect`/`useLayoutEffect` for genuinely synchronizing with external systems (DOM APIs, subscriptions, imperative scrolling/focus, etc.), and keep their dependency lists minimal — extract stable callbacks that read the latest props/state with `useEffectEvent` rather than resubscribing on every change. For expensive derived computations (e.g. searching/filtering a large tree) that must not block a synchronous, user-facing update like typing in a controlled input, keep the input update synchronous and derive the expensive result through `useDeferredValue` or `startTransition` so it runs at a lower priority; consider surfacing a pending indicator (`value !== deferredValue`) while it catches up. Example:

```js
// Avoid: effect-based sync causes a stale-UI flash
useEffect(() => {
  if (matches.length > 0) selectFirst(matches[0]);
}, [matches]);

// Prefer: derive during render
const [prevQuery, setPrevQuery] = useState(query);
if (prevQuery !== query) {
  setPrevQuery(query);
  if (matches.length > 0) selectFirst(matches[0]);
}

// Defer expensive derived work without blocking input
const deferredQuery = useDeferredValue(query);
const matches = useMemo(() => findMatches(deferredQuery), [deferredQuery]);
```
