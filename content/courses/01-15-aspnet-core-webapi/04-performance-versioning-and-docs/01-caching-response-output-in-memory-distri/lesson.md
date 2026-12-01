---
title: Caching: response, output, in-memory, distributed, HybridCache
slug: caching-response-output-in-memory-distributed-hybridcache
grade: Intermediate
priority: High
---

| Cache | Where | Use |
|---|---|---|
| HTTP caching headers (`Cache-Control`, `ETag`) | Client/CDN/proxy | Public GET resources |
| Output caching (.NET 7) | Server memory (or Redis) | Whole responses; tag-based eviction |
| `IMemoryCache` | Process memory | Single instance, fast |
| `IDistributedCache` (Redis, SQL) | Shared | Multiple instances / scale-out |
| `HybridCache` (.NET 9) | L1 memory + L2 distributed | Stampede protection, tags, one API |

```csharp
builder.Services.AddHybridCache();
public class ProductService(HybridCache cache, AppDbContext db)
{
    public ValueTask<ProductDto?> GetAsync(int id, CancellationToken ct) =>
        cache.GetOrCreateAsync($"product:{id}", async token =>
            await db.Products.Where(p => p.Id == id).Select(p => new ProductDto(p.Id, p.Name, p.Price)).FirstOrDefaultAsync(token),
            cancellationToken: ct);
}
```

Cache invalidation strategies: expiration (absolute/sliding), explicit removal on write, tags, versioned keys.

### How it works

Caching trades freshness for speed. Each layer is closer to the user: an HTTP cache at a CDN never reaches your server at all, output caching skips your endpoint, and data caching (`IMemoryCache`, Redis, `HybridCache`) skips the database. With several API instances, an in-memory cache is different on every server, so a write on one server leaves stale data on the others. That is where a distributed cache or HybridCache's L2 comes in.

A **cache stampede** happens when a popular key expires and 500 requests miss at once, all hitting the database. HybridCache lets only one caller rebuild the value while the others wait for it.

### Common mistakes

- Caching per-user data under a shared key, so one customer sees another customer's basket. Put the user or tenant id in the key.
- No expiry and no invalidation, so a price change shows up hours later.
- Expecting output caching to cache authenticated requests. By default it only caches `200` responses to GET or HEAD without auth or cookies.
- Caching EF entities with tracking. Cache plain DTOs.

### Real-world example

A product catalogue API gets 2,000 requests a second for 50,000 products that change a few times a day. Product details live in HybridCache for 10 minutes, and an admin update calls `RemoveAsync($"product:{id}")`. Database load drops by over 95% and the p95 response time goes from about 80 ms to under 5 ms.

### Try it yourself

1. Add output caching to a list endpoint with a tag, and evict the tag when a product is created.
2. Wrap a slow query in `HybridCache.GetOrCreateAsync` and log how often the factory really runs under load.
3. Add `ETag` support to `GET /api/products/{id}` so an unchanged product returns `304`.
