---
title: Guard nullable attribute access
description: 'Several defects came from treating optional values as if they were always
  present. Follow these rules whenever a value can legitimately be `None`:


  1. Annotate it honestly. If a parameter''s default is `None`, its type must be `Optional[T]`
  (e.g. `metadata: Optional[Dict[str, Any]] = None`), not `T = None`. A wrong annotation
  hides the nullability from type...'
repository: kyegomez/swarms#probe1
label: Null Handling
language: Python
comments_count: 9
repository_stars: 7423
---

Several defects came from treating optional values as if they were always present. Follow these rules whenever a value can legitimately be `None`:

1. Annotate it honestly. If a parameter's default is `None`, its type must be `Optional[T]` (e.g. `metadata: Optional[Dict[str, Any]] = None`), not `T = None`. A wrong annotation hides the nullability from type checkers and from readers.

2. Bind-then-check instead of re-accessing `self.x` or chained attributes repeatedly. Type narrowing from an `if obj.attr:` check does not survive across calls or threads, and a value can change between two reads. Capture it in a local first:
```python
path = self.memory_md_path
if path and os.path.exists(path):
    size = os.path.getsize(path)
```

3. Never dereference a possibly-absent attribute or nested object unconditionally. Use `getattr(obj, "attr", default)` (or an explicit `is None` guard) so a missing/None attribute degrades gracefully instead of raising:
```python
isinstance(getattr(self.director, "llm", None), LiteLLM)

sum_agent_usage([
    getattr(self.knowledge_generator, "agent", None),
    getattr(self.reasoner, "agent", None),
])
```

4. Before using a nullable value in an operation (arithmetic, string formatting, dict keys), validate its type/truthiness rather than assuming the happy path:
```python
value = usage.get(key, 0)
if isinstance(value, (int, float)):
    total[key] += value

role = agent.agent_name or "Worker"
```

Applying these checks consistently prevents `AttributeError`/`TypeError` crashes in code paths that run inside `finally` blocks, validation loops, or state-restore logic, where a silent failure or exception is especially costly.