---
title: Loading related data: eager, explicit, lazy
slug: loading-related-data-eager-explicit-lazy
grade: Intermediate
priority: High
---

```csharp
// Eager loading
var orders = await db.Orders
    .Include(o => o.Customer)
    .Include(o => o.Lines.Where(l => l.Qty > 0))      // filtered include (EF 5)
        .ThenInclude(l => l.Product)
    .AsSplitQuery()                                     // avoid cartesian explosion with multiple collections
    .ToListAsync();

// Explicit loading
var customer = await db.Customers.FirstAsync(c => c.Id == id);
await db.Entry(customer).Collection(c => c.Orders).LoadAsync();
await db.Entry(order).Reference(o => o.Customer).LoadAsync();

// Lazy loading (opt-in): Microsoft.EntityFrameworkCore.Proxies + UseLazyLoadingProxies(); virtual navigations
```

| | When loaded | Risk |
|---|---|---|
| Eager (`Include`) | Same query | Cartesian explosion with several collections → `AsSplitQuery` |
| Explicit | When you call `Load` | Extra round trips, but controlled |
| Lazy | On first access of navigation | **N+1 queries**, hidden DB calls, serialisation loops |

### How it works

By default EF loads only the entity you ask for. Related data stays empty until you say how to load it. Eager loading joins the related tables into the same query. Explicit loading fetches them later when you call `Load`. Lazy loading uses proxy classes that fetch the data the moment you touch a navigation property, which feels convenient and is the most common cause of slow EF apps.

With two or more collection `Include`s in one query, SQL returns every combination of rows (a cartesian product). Ten lines and ten payments for one order becomes a hundred rows. `AsSplitQuery` sends one query per collection instead.

### Common mistakes

- The N+1 problem: one query for 50 orders, then one more query per order when a loop reads `order.Customer.Name`. That is 51 round trips.
- Including everything "just in case". Each `Include` adds joins and data you may not show.
- Using split queries without thinking about consistency. Each query runs separately, so data can change between them unless you use a transaction.

### Try it yourself

1. Turn on lazy loading, loop over 50 orders printing the customer name, and count the SQL statements in the log.
2. Fix it with `Include`, then fix it again with a `Select` projection. Compare both.
3. Include two collections, count the rows returned, then add `AsSplitQuery` and count again.
