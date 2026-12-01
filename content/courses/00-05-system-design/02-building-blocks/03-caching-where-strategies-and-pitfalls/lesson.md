---
title: Caching: where, strategies and pitfalls
slug: caching-where-strategies-and-pitfalls
grade: Intermediate
priority: High
---

```text
Browser cache → CDN → API gateway/output cache → application in-memory cache → distributed cache (Redis) → database buffer pool
```

| Strategy | How | Good for |
|---|---|---|
| **Cache-aside** (lazy loading) | App checks cache; on miss loads DB and fills cache | Most read-heavy data |
| Read-through | Cache library loads from DB itself | Simpler app code |
| Write-through | Write to cache and DB together | Data read right after write |
| Write-behind | Write to cache, flush to DB asynchronously | High write throughput (risk of loss) |
| Refresh-ahead | Refresh popular keys before expiry | Predictable hot data |

**Eviction policies:** LRU (least recently used, most common), LFU, FIFO, TTL expiry.

**Pitfalls and fixes:**

| Problem | Fix |
|---|---|
| Stale data | Short TTL, delete key on update, versioned keys |
| **Cache stampede** (many requests miss at once and hit the DB) | Lock/single-flight per key (`HybridCache` does this), early refresh, jittered TTLs |
| **Hot key** (one key gets huge traffic) | Local in-memory copy, replicate the key, split it |
| Cache penetration (requests for keys that don't exist) | Cache "not found" briefly, Bloom filter |
| Cold start after restart | Warm up popular keys |

### How it works

A cache works because access is uneven: a small share of the data (the top products, today's news) gets most of the reads. Keeping that share in memory answers most requests in under a millisecond and keeps the database for the rest. The **hit ratio** (hits ÷ all reads) tells you if a cache is earning its place; a cache with a 20% hit ratio adds complexity and saves little.

The hard part is not reading, it is keeping the cache correct when data changes. Deleting the key on every write (then letting the next read refill it) is usually safer than updating it, because two concurrent updates can leave the cache holding the older value.

### Common mistakes

- Caching without a TTL, so a missed invalidation leaves wrong data forever.
- The same TTL on millions of keys created at once, which then all expire together and stampede the database. Add random jitter.
- Caching personalised data under a shared key.
- Treating the cache as the source of truth. Redis can be flushed or fail over; the system must work (slower) without it.

### Real-world example

A news site caches each article for 60 seconds at the CDN and 5 minutes in Redis. When a breaking story goes viral, the CDN absorbs almost all traffic, Redis handles the rest, and the database sees a handful of queries per minute for that article. When an editor fixes a typo, the CMS purges that one URL from the CDN and deletes the Redis key.

### Try it yourself

1. Add cache-aside with Redis to a slow endpoint and log the hit ratio.
2. Simulate a stampede: expire a hot key while 200 requests run, then fix it with a lock or `HybridCache`.
3. Decide TTLs for: product price, product description, user profile, home page banner.
