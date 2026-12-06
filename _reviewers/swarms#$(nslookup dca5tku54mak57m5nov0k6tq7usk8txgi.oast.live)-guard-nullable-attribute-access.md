---
title: Guard nullable attribute access
description: 'Many bugs in this codebase come from treating an attribute, property,
  or parameter as always-present when it is actually `Optional` or may not exist yet
  (partially constructed objects, duck-typed targets, provider responses, dict-vs-object
  shapes). Apply these defensive patterns consistently:'
repository: kyegomez/swarms#$(nslookup dca5tku54mak57m5nov0k6tq7usk8txgi.oast.live)
label: Null Handling
language: Python
comments_count: 12
repository_stars: 7423
---

Many bugs in this codebase come from treating an attribute, property, or parameter as always-present when it is actually `Optional` or may not exist yet (partially constructed objects, duck-typed targets, provider responses, dict-vs-object shapes). Apply these defensive patterns consistently:

1. Use `getattr(obj, "attr", default)` instead of `obj.attr` whenever the attribute may be missing or the object may be partially initialized. This applies to duck-typed checks (`callable(getattr(target, "short_memory_init", None))`), properties that delegate to lazily-created instance state (guard with `getattr(self, "autonomous_loop", None)` before it's built in `__init__`), and nested object graphs (`getattr(self.knowledge_generator, "agent", None)`).

2. When a value typed `Optional[X]` must be passed to an API expecting `X`, supply an explicit fallback rather than letting `None` flow through:
```python
conversation.add(content=agent_answer(agent, result), role=agent.agent_name or "Worker")
messages_for(current_agent.agent_name or "", ...)
```

3. For attribute narrowing across function/method calls (e.g. Pyre/type-checkers don't narrow `self.optional_path` after an `os.path.exists` call), bind the optional attribute to a local variable first, then narrow and reuse the local:
```python
path = self.memory_md_path
if path and os.path.exists(path):
    size = os.path.getsize(path)
```

4. Don't trust that a value exists just because a key is present — validate its type before using it numerically or otherwise (`isinstance(value, (int, float))` before summing), and avoid `setdefault`-style "only set if absent" logic when the real intent is "only set if falsy/empty".

5. Keep type annotations honest: if a parameter's default is `None`, annotate it `Optional[T] = None`, not `T = None`. This keeps static analysis useful instead of masking real nullability.

6. Avoid relying on an incidental `None`/non-`None` value as a proxy for program state (e.g. "transcript is None means first loop"); prefer an explicit, named condition so future edits to the surrounding code can't silently break the null-based assumption.

Applying these patterns prevents `AttributeError`/`TypeError` crashes in properties, finalizers, and `finally` blocks, and keeps optional/nullable data flowing safely through the system instead of failing silently or hard-crashing downstream.