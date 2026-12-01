---
title: Querying, tracking vs no-tracking
slug: querying-tracking-vs-no-tracking
grade: Basic
priority: High
---

```csharp
var c = await db.Customers.FindAsync(5);                         // checks the change tracker first, then DB
var active = await db.Customers.Where(x => x.IsActive).OrderBy(x => x.Name).ToListAsync(ct);

// Read-only: skip change tracking (faster, less memory)
var list = await db.Products.AsNoTracking().Where(p => p.Price > 100).ToListAsync(ct);

// Projection: best for read models; selects only needed columns, never tracked
var dtos = await db.Orders
    .Where(o => o.CreatedAt >= from)
    .Select(o => new OrderDto(o.Id, o.Customer.Name, o.Total))
    .ToListAsync(ct);
```

`AsNoTrackingWithIdentityResolution()`: no tracking but still one instance per key. Configure default: `UseQueryTrackingBehavior(QueryTrackingBehavior.NoTracking)` for read-heavy contexts.

### How it works

A LINQ query on a `DbSet` does nothing until you enumerate it with `ToListAsync`, `FirstAsync`, `CountAsync` and so on. Up to that point you are only building an expression tree. EF then translates the whole tree to SQL, runs it and builds objects from the rows.

With tracking on, EF keeps a snapshot of every loaded entity so it can tell later what you changed. That costs memory and time. With `AsNoTracking`, EF skips the snapshot. With `Select` projections into DTOs, nothing is tracked at all, and EF only reads the columns you asked for.

### Common mistakes

- Calling `ToList()` too early and then filtering in memory. `db.Orders.ToList().Where(...)` loads the entire table.
- Tracking thousands of rows for a read-only report page.
- Returning entities straight from an API. You leak columns you did not mean to share and risk serialisation loops. Project to a DTO.

### Real-world example

A product list page with filters and paging should be one projected query: `Where` for the filters, `OrderBy`, `Skip` and `Take` for the page, and `Select` into a small DTO. That is one round trip that reads only the needed columns, with no tracking cost. The edit page loads one tracked entity because it will be saved.

### Try it yourself

1. Write the same list query three ways: tracked entities, `AsNoTracking`, and a `Select` DTO.
2. Log the SQL for each and compare the column lists.
3. Measure each with 10,000 rows using `Stopwatch` and note the difference.
