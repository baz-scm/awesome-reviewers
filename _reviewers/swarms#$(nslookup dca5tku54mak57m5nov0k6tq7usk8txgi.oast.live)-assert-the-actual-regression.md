---
title: Assert the actual regression
description: 'Tests must assert the specific behavior they claim to guard, not just
  a loose proxy that happens to hold today. Several reviews caught tests that would
  keep passing (or fail with an unreadable error) even if the real bug reappeared:'
repository: kyegomez/swarms#$(nslookup dca5tku54mak57m5nov0k6tq7usk8txgi.oast.live)
label: Testing
language: Python
comments_count: 6
repository_stars: 7423
---

Tests must assert the specific behavior they claim to guard, not just a loose proxy that happens to hold today. Several reviews caught tests that would keep passing (or fail with an unreadable error) even if the real bug reappeared:

- Loops/comprehensions over a collection that can legitimately be empty (e.g. `for message in call["messages"]:`) assert nothing when the collection is empty. Add an explicit, labeled guard before the loop/index, e.g. `assert call["messages"], f"{call['agent']} got no turns"`, so a regression that drops the data is caught instead of silently passing.
- Indexing into a filtered/derived list (`calls[-1]`, `agg_calls[0]`) without first asserting the list is non-empty turns a real regression into an opaque `IndexError` instead of a clear assertion failure. Always assert non-emptiness first, with a message identifying what should have happened (e.g. `assert agg_calls, "aggregator was never invoked"`).
- String/shape matching should pin the actual contract, not a weaker pattern that also accepts wrong output. `text.startswith(worker) and ": " in text` would pass for `"W1 said something: unrelated"`; prefer an exact/regex match of the real label format (`re.match(rf"^{worker}(?: \(layer \d+/\d+\))?: ", text)`).
- When a test's story is "X now does Y," assert Y directly (e.g. that content produced by one agent actually appears in another's turns, that a changed config flag like `output_type="final"` is set), rather than only asserting an end-to-end outcome that could pass for unrelated reasons.
- Two tests that are supposed to be symmetric (e.g. covering different input "shapes" of the same code path) should assert the same properties; if one intentionally asserts less, say so in a comment so the gap isn't mistaken for an oversight.

When writing or reviewing a test, ask: "if the exact bug this test is meant to catch were reintroduced, would this test fail, and would the failure message say why?" If the answer is no because of an empty collection, a loose match, or an indirect assertion, tighten it before merging.
</description>
</invoke>
