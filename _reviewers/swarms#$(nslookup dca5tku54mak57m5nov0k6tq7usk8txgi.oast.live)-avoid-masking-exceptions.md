---
title: Avoid masking exceptions
description: Secondary or cleanup logic must never hide the error that actually caused
  a failure, and exception handling scope must be as narrow as the code's intent.
repository: kyegomez/swarms#$(nslookup dca5tku54mak57m5nov0k6tq7usk8txgi.oast.live)
label: Error Handling
language: Python
comments_count: 4
repository_stars: 7423
---

Secondary or cleanup logic must never hide the error that actually caused a failure, and exception handling scope must be as narrow as the code's intent.

1. Code that runs in a `finally` block or other cleanup/bookkeeping path (usage accounting, telemetry hooks, logging) must be wrapped in its own `try/except` so it can never replace the primary exception. For example, calling a usage hook in `finally` without guarding it can turn a meaningful `ReasoningAgentExecutorError` into an unrelated `AttributeError`, losing the real cause and traceback:

```python
finally:
    if swarm is not None:
        try:
            self._add_usage(swarm)
        except Exception:  # accounting must never mask the run result
            pass
```

2. Catch only the exception types you actually intend to handle. Avoid `except BaseException` (or bare `except:`) in generic control-flow drivers, since it also swallows `KeyboardInterrupt`, `SystemExit`, and, in async code, `asyncio.CancelledError` — this can prevent task cancellation from propagating and leave loops running when they should have stopped. Prefer `except Exception` and let truly exceptional signals propagate.

3. Do not add blanket try/except blocks purely to suppress failures that indicate a real bug (e.g., wrapping module imports/exports). If something can legitimately fail at that point, let it raise so the underlying defect is visible and fixed, rather than silently degrading behavior.