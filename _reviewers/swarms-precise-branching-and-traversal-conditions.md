---
title: Precise branching and traversal conditions
description: 'When writing dispatch logic (if/elif chains) or recursive tree/graph
  traversal, make sure each condition encodes the exact semantic set you intend to
  match, not an easy-to-write type check order that happens to work for the current
  tests. Two common failure modes seen in review:'
repository: kyegomez/swarms
label: Algorithms
language: Python
comments_count: 3
repository_stars: 7423
---

When writing dispatch logic (if/elif chains) or recursive tree/graph traversal, make sure each condition encodes the exact semantic set you intend to match, not an easy-to-write type check order that happens to work for the current tests. Two common failure modes seen in review:

1. Branch ordering by proxy attribute instead of by actual kind. In a serializer's `_serialize_attr`, `callable(attr_value)` is checked before `isinstance(attr_value, SerializableMixin)`. Any mixin that also defines `__call__` (e.g. an `Agent` subclass) is silently routed into the "callable" branch and summarized as `{"name":..., "doc":...}` instead of being recursively serialized, even though the whole point of the mixin check (and `strict` mode) is to guarantee full recursion/validation. When adding a new type check to an existing chain, verify it is ordered (or combined) so it cannot be shadowed by an earlier, broader check.

2. Gating a side-effecting operation (like `compile()`) on the wrong object's type instead of the full set of conditions that originally justified it. Replacing `isinstance(agent, GraphWorkflow)` (checked on the original input before wrapping) with a check on `node.agent` broadens the match to any node carrying a `GraphWorkflow`, regardless of how that node was constructed. State explicitly all the conditions required (node kind, wrapped-type, and current state) rather than relying on a single narrower-looking check:
```python
if (
    node.type == NodeType.SUBGRAPH
    and isinstance(node.agent, GraphWorkflow)
    and not node.agent._compiled
):
    node.agent.compile()
```

3. Recursive traversal over heterogeneous nested structures (e.g. JSON schema dicts) must distinguish structural keys from name-indexed containers whose values are arbitrary user data. A key-removal routine special-cased `properties` but missed other name-keyed maps (`$defs`, `definitions`, `patternProperties`), so a model literally named `type` under one of those keys could trigger an unintended deletion in a sibling entry. Generalize the special case to the full set of name-keyed container keywords relevant to the schema/structure being traversed:
```python
elif key in ("properties", "$defs", "definitions", "patternProperties") and isinstance(d[key], dict):
    for prop in d[key].values():
        if isinstance(prop, dict):
            _remove_a_key(prop, remove_key)
```

Before merging any branching or recursive-traversal logic, enumerate the full set of inputs/edge cases (subclasses that also satisfy an earlier check, nodes constructed outside the expected factory path, additional name-keyed containers, non-standard loop-count types) and verify the condition set covers them explicitly, rather than relying on whichever check happens to be written first or matches the common case.</description>
</invoke>
