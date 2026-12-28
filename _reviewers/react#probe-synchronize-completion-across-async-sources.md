---
title: Synchronize completion across async sources
description: When code tracks completion or "done" state across multiple independent
  asynchronous sources (streams, channels, callbacks, deferred references), don't
  assume a single, simple signal is enough, and don't assume earlier-recorded state
  or types still hold by the time they're used. Concurrent work can mutate shared
  state or resolve in an order you didn't...
repository: facebook/react#probe
label: Concurrency
language: JavaScript
comments_count: 4
repository_stars: 251678
---

When code tracks completion or "done" state across multiple independent asynchronous sources (streams, channels, callbacks, deferred references), don't assume a single, simple signal is enough, and don't assume earlier-recorded state or types still hold by the time they're used. Concurrent work can mutate shared state or resolve in an order you didn't anticipate, so you must: (1) account for every source of pending work when computing whether something is fully complete (e.g., when closing a "tee" that mirrors a stream, pending debug objects retained for a separate debug channel must be counted, otherwise the tee can close prematurely); (2) tie a value's resolution to the specific async source it actually depends on rather than a global "everything finished" signal (e.g., ledger totals that only ever come from the main stream must resolve when the main stream ends, not only when all streams, including an independent debug channel, have closed); (3) re-validate state at the point of use instead of trusting a type/status recorded earlier, since another async callback (rejection, cyclic resolution, etc.) may have already mutated the underlying object. Add an explicit runtime check with a short comment explaining why the "impossible" race can actually happen, rather than relying on the static type to guarantee it:

```js
function initializeChunkIfUnblocked(response, handler) {
  if (handler.deps !== 0 || handler.errored) return;
  const chunk = handler.chunk;
  // handler.chunk is typed as BlockedChunk, but another async callback
  // (rejectReference or a cyclic reference) may have already mutated it
  // in place before this final dependency resolves.
  if (chunk === null || chunk.status !== BLOCKED) return;
  ...
}
```
When reviewing concurrency-sensitive code, ask: what are all the independent async sources that can affect this state, in what order can they fire, and does the completion/pending accounting reflect every one of them?