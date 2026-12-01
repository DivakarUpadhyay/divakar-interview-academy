---
title: Raw SQL, stored procedures and bulk operations
slug: raw-sql-stored-procedures-and-bulk-operations
grade: Intermediate
priority: High
---

```csharp
// Raw SQL returning entities: interpolation is parameterised (safe)
var big = await db.Orders.FromSql($"SELECT * FROM Orders WHERE Total > {minTotal}").Where(o => o.Status == "Open").ToListAsync();

// Unmapped types (EF Core 8)
var rows = await db.Database.SqlQuery<SalesRow>($"EXEC dbo.usp_SalesByMonth @Year = {year}").ToListAsync();

// Non-query
await db.Database.ExecuteSqlAsync($"UPDATE Products SET Price = Price * {factor} WHERE CategoryId = {cat}");

// Set-based bulk update/delete without loading entities (EF Core 7)
await db.Orders.Where(o => o.CreatedAt < cutoff && o.Status == "Draft").ExecuteDeleteAsync(ct);
await db.Products.Where(p => p.CategoryId == 3)
    .ExecuteUpdateAsync(s => s.SetProperty(p => p.Price, p => p.Price * 1.1m), ct);
```

`FromSqlRaw`/`ExecuteSqlRaw` take a string + parameters: never concatenate user input into them. `ExecuteUpdate/Delete` bypass the change tracker (tracked entities become stale) and run immediately.

### How it works

EF covers most queries, but sometimes SQL is simpler: a reporting query with window functions, an existing stored procedure, or a hint the DBA asked for. `FromSql` with an interpolated string turns each `{value}` into a real SQL parameter, so it is safe. The `Raw` versions take a plain string and are only safe if you pass parameters separately.

`ExecuteUpdate` and `ExecuteDelete` run one set-based statement in the database without loading any rows into memory. Updating a million rows this way takes seconds instead of minutes.

### Common mistakes

- Building SQL with `+` or `string.Format` and user input. That is SQL injection, even inside EF.
- Using `ExecuteUpdate` and then trusting tracked entities in the same context. They still hold the old values.
- Using `FromSql` with a stored procedure and then adding `Where` after it. EF cannot compose on top of `EXEC`, so it fails or filters in memory.

### Try it yourself

1. Write a report that groups sales by month with `SqlQuery<T>` into an unmapped record.
2. Delete all draft orders older than 30 days with `ExecuteDeleteAsync` and check the single SQL statement in the log.
3. Write the same delete with a loop and `Remove`, time both, and compare.
