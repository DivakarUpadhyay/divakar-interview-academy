---
title: Concurrency control
slug: concurrency-control
grade: Intermediate
priority: High
---

```csharp
public class Product
{
    public int Id { get; set; }
    public decimal Price { get; set; }
    [Timestamp] public byte[] RowVersion { get; set; } = [];      // SQL Server rowversion
}

try
{
    product.Price = newPrice;
    await db.SaveChangesAsync();          // UPDATE ... WHERE Id = @id AND RowVersion = @originalVersion
}
catch (DbUpdateConcurrencyException ex)
{
    var entry = ex.Entries.Single();
    var dbValues = await entry.GetDatabaseValuesAsync();
    // options: client wins (refresh original values and retry), store wins (reload), or ask the user to merge
}
```

**Optimistic concurrency** (rowversion / `IsConcurrencyToken()`): no locks; detect conflicts on save, default choice for web apps. Pessimistic (locks: `SELECT ... WITH (UPDLOCK)`, serializable transactions): prevents conflicts but reduces throughput.

### How it works

Optimistic concurrency assumes conflicts are rare. Each row carries a version, usually a SQL Server `rowversion` that changes on every update. When EF saves, it adds `AND RowVersion = @original` to the `WHERE` clause. If someone else changed the row first, no rows match, EF sees zero rows affected and throws `DbUpdateConcurrencyException`. Nothing is overwritten silently.

### Common mistakes

- Having no concurrency token at all. The last save wins and nobody notices that an earlier change was lost.
- Catching the exception and simply retrying the same values. That is the same as having no check.
- Forgetting to send the row version to the browser and back in web apps. Without the original version, EF compares against the current one and never detects a conflict.

### Real-world example

Two support agents open the same ticket. The first changes the priority and saves. The second changes the status and saves a minute later. With a row version the second save fails, the screen reloads with the current values and shows the agent what changed, and the agent applies the status change again on top of the fresh data.

### Try it yourself

1. Add a `[Timestamp]` column to `Product`.
2. Load the same product in two contexts, change the price in both, and save both. Catch the exception from the second save.
3. Implement "store wins" and "client wins" handlers and explain when you would use each.
