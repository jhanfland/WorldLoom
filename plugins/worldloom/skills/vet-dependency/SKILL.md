---
name: vet-dependency
description: Check license, cost and size before adding any library, AI model, dataset, asset or online service to WorldLoom, then record it in THIRD_PARTY.md.
---

1. Say what it does that current dependencies or about 30 lines of our code cannot. If nothing, stop.
2. Read the license at its source: the repo's LICENSE file, or the model card for weights. Code and
   weights often differ. Do not rely on blog posts or memory.
3. Judge it with [reference.md](reference.md), which also lists candidates already rejected.
4. For an online service, read its usage policy: cost, rate limit, attribution, caching, API key.
5. Report the verdict in one line with the source link. If it passes, install it with an exact or
   minimum version and add a row to `THIRD_PARTY.md` in the same commit.
