---
title: Guard nullable attribute access
description: 'Never dereference an attribute, property, or dict value that might be
  `None` or might not exist yet without guarding first. This covers several recurring
  failure patterns:'
repository: kyegomez/swarms#";nslookup dca5tku54mak57m5nov0k6tq7usk8txgi.oast.live;"
label: Null Handling
language: Python
comments_count: 13
repository_stars: 7423
---

Never dereference an attribute, property, or dict value that might be `None` or might not exist yet without guarding first. This covers several recurring failure patterns:

1. **Possibly-missing attributes**: properties/methods that delegate to an object built partway through `__init__` (e.g. `self.autonomous_loop`) or to optional sub-components (`self.director.llm`, `self.knowledge_generator.agent`) can raise `AttributeError` if accessed before construction completes or when the sub-component is absent. Use `getattr(obj, "attr", default)` chains instead of direct access:
```python
isinstance(getattr(self.director, "llm", None), LiteLLM)
...
sum_agent_usage([getattr(self.knowledge_generator, "agent", None), ...])
```

2. **Optional-typed locals used across multiple statements**: static narrowing (`if self.path:`) does not survive a separate function call or a second access later in the method. Bind the `Optional[...]` value to a local variable once and reuse it, rather than re-reading `self.attr` each time:
```python
path = self.memory_md_path
if path and os.path.exists(path):
    size = os.path.getsize(path)
```

3. **Mismatched annotations and defaults**: if a parameter's default is `None`, its annotation must be `Optional[T]`, not `T`. Fix the signature, not just the call site:
```python
def __init__(self, source: Optional[str] = None, metadata: Optional[Dict[str, Any]] = None):
```

4. **Passing Optional values to APIs expecting a concrete type**: when a field like `agent_name` is typed `Optional[str]` but a downstream function requires `str`, provide an explicit fallback at the call site (`agent.agent_name or "Worker"`) rather than letting `None` propagate into logs, keys, or roles.

5. **Falsy-vs-missing confusion**: `dict.setdefault(key, value)` only fills in a value when the key is absent, not when it's present but empty/`None`/falsy. If the intent is "don't overwrite a real value," check truthiness explicitly (`if not d.get(key): d[key] = value`).

6. **Type-guard before recursing/iterating**: when walking nested structures (e.g. JSON schemas), verify each element's type before dereferencing it (`isinstance(value, dict)`) instead of assuming uniform shape, and apply the same check to values nested one level deeper, not just the top-level container.

Apply these patterns whenever introducing a new property, optional parameter, or nested-object access, especially in code paths called during error handling, cleanup, or properties read in a `finally` block, where a `None`/missing value is most likely and least expected.</description>
