---
title: EF Core performance checklist
slug: ef-core-performance-checklist
grade: Advanced
priority: High
---

1. **Project** with `Select`: fetch only needed columns.
2. `AsNoTracking` for read-only queries.
3. Avoid **N+1**: no lazy loading in loops; `Include` or projection.
4. `AsSplitQuery` for multiple collection includes (cartesian explosion).
5. **Paginate**; never load whole tables.
6. Indexes for filters/joins/order-bys (`HasIndex`).
7. `ExecuteUpdate`/`ExecuteDelete` for set-based changes.
8. `AddDbContextPool` and **compiled queries** (`EF.CompileAsyncQuery`) for hot paths.
9. Keep contexts short-lived; don't track thousands of entities (DetectChanges cost).
10. Check generated SQL (`ToQueryString`, logging) and execution plans; drop to Dapper/raw SQL for complex reports.
11. Avoid client-side `ToList()` before `Where`.
12. Use `AnyAsync` for existence, `CountAsync` only when needed.

```csharp
private static readonly Func<AppDbContext, int, Task<Product?>> GetById =
    EF.CompileAsyncQuery((AppDbContext db, int id) => db.Products.FirstOrDefault(p => p.Id == id));
```

### How to use this checklist

Do not apply all twelve points blindly. Measure first. Turn on SQL logging or Application Insights, find the slowest or most frequent queries, and fix those. In most real apps two or three changes, usually projection, removing N+1 and adding one missing index, solve almost all the slowness.

### A worked example

A dashboard took four seconds. The log showed 120 queries. Lazy loading was reading the customer of each order inside a Razor loop (N+1), and every query loaded full entities with a large `Notes` column. The fix was one projected query with the customer name in the DTO, `AsNoTracking`, and an index on `(Status, CreatedAt)`. The page dropped to 150 milliseconds with three SQL statements.

### Common mistakes

- Adding compiled queries or context pooling before fixing the real problem. They save microseconds while N+1 costs seconds.
- Caching everything in memory to hide slow queries. The data goes stale and memory grows.
- Not checking the execution plan. A query that looks fine in LINQ may scan a whole table because an index is missing.

### Try it yourself

1. Seed 100,000 orders. Write the slowest reasonable version of an "orders this month" page.
2. Apply the checklist one item at a time and record the time after each step.
3. Keep only the changes that made a real difference and note why.
