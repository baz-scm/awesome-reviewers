---
title: Prefer iterative, efficient algorithms
description: When traversing or accumulating over structures whose size or depth is
  not bounded by the code itself (fiber/DOM trees, linked async-node chains, promise
  listener chains, growing sets/queues), avoid naive recursive or full-rescan implementations—they
  can blow the call stack or degrade to quadratic time as the structure grows.
repository: facebook/react#probe
label: Algorithms
language: JavaScript
comments_count: 5
repository_stars: 251678
---

When traversing or accumulating over structures whose size or depth is not bounded by the code itself (fiber/DOM trees, linked async-node chains, promise listener chains, growing sets/queues), avoid naive recursive or full-rescan implementations—they can blow the call stack or degrade to quadratic time as the structure grows.

- Replace recursion with an explicit loop/stack when walking trees or chains whose depth is driven by user input or runtime data, since recursion depth there can cause stack overflows. For example, instead of recursively descending a fiber tree:
```js
function findByHostInstance(internals, root, hostInstance) {
  let current = root;
  while (true) {
    if (getHostInstanceForFiber(internals, current) === hostInstance) {
      return current;
    }
    if (current.child !== null) {
      current = current.child;
      continue;
    }
    while (current !== root && current.sibling === null) {
      current = current.return;
    }
    if (current === root) return null;
    current = current.sibling;
  }
}
```
The same applies to call chains that re-invoke themselves after a status change (e.g. waking/resolving a chunk) or to deeply linked "previous"/"awaited" pointers—check state first and loop/iterate rather than recursing again.

- When merging, draining, or accumulating state over repeated batches, avoid redoing full work on every pass (e.g., re-merging an entire Set, or re-scanning an array from the front). Track incremental progress with cursors, deltas, or a pointer into a buffer, and pick data structures that support cheap incremental operations (e.g., a linked list for O(1) removal/append instead of an array that requires shifting or risks stale entries). Favor designs where amortized cost per unit of new data stays constant rather than growing with the total accumulated size, and add a test that measures operation count across repeated batches to catch regressions to quadratic behavior.

Before merging, consider the worst-case depth/size of the structure and the growth pattern of repeated operations, and choose an iterative, incrementally-updating approach whenever recursion depth or redundant full-collection work could scale with runtime data.</description>
</RawReviewerOutputSchema>

