---
title: Rate limiting, search, storage and CDNs
slug: rate-limiting-search-storage-and-cdns
grade: Intermediate
priority: Medium
---

**Rate limiting algorithms:**

| Algorithm | Idea |
|---|---|
| Fixed window | Count requests per minute window: simple, bursty at edges |
| Sliding window log/counter | Smoother limit over a moving window |
| **Token bucket** | Tokens refill at a rate; each request takes one; allows short bursts: most common |
| Leaky bucket | Requests leave at a constant rate: smooths traffic |

Distributed rate limiting keeps counters in Redis (atomic `INCR` with expiry or Lua scripts). ASP.NET Core has `AddRateLimiter` with fixed window, sliding window, token bucket and concurrency limiters; return **429** with `Retry-After`.

**Search:** an inverted index (word → documents) in Elasticsearch/Azure AI Search, fed asynchronously from the database (change events); supports full text, typo tolerance, facets and ranking.

**Files and media:** store in object storage (Blob/S3), keep only metadata + URL in the database, upload directly from the client with pre-signed/SAS URLs, serve through a CDN, process asynchronously (thumbnails, virus scan, transcoding) via a queue.

### How it works

A **rate limiter** protects a system from overload and abuse by counting requests per client (user, API key or IP) and rejecting extras with `429`. With many API servers the counters must be shared, usually in Redis with atomic operations, or enforced at the gateway. A **search engine** keeps an inverted index (word → list of documents), which is why it can find "red leather shoes" among millions of products in milliseconds where SQL `LIKE '%red%'` would scan everything. A **CDN** keeps copies of static content in data centres near users, so a user in Mumbai gets images from Mumbai instead of from a server in Virginia.

### Common mistakes

- Rate limiting only by IP. Many users behind one office or mobile carrier share an IP, and attackers rotate IPs. Combine IP, user and API-key limits.
- Treating the search index as the source of truth. It is a copy that can lag or be rebuilt; the database owns the data.
- Serving user uploads through your API servers instead of signed URLs to object storage.
- Long CDN cache times on files whose names don't change, so a fix takes hours to reach users. Put a version or hash in file names.

### Real-world example

A public weather API allows 1,000 calls a day on the free plan, enforced at Azure API Management with a key per customer. Map tiles (static images) come from a CDN with a one-week cache, because their URLs include a version. The location search box uses an Elasticsearch index rebuilt every night from the cities database, with typo tolerance so "Bangalor" still finds Bangalore.

### Try it yourself

1. Implement a token bucket in C# and test it with bursts of requests.
2. Upload a file to blob storage from a browser using a SAS (pre-signed) URL, without the file passing through your API.
3. Compare `LIKE '%term%'` on 1 million rows with SQL Server full-text search or a small Elasticsearch index.
