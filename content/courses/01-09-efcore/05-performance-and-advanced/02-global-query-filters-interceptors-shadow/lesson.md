---
title: Global query filters, interceptors, shadow properties and temporal tables
slug: global-query-filters-interceptors-shadow-properties-and-temporal-tables
grade: Advanced
priority: Medium
---

```csharp
// Soft delete + multi-tenancy filter
b.Entity<Order>().HasQueryFilter(o => !o.IsDeleted && o.TenantId == _tenantId);
db.Orders.IgnoreQueryFilters();                         // bypass when needed

// Shadow property: exists in the model/table but not in the class
b.Entity<Order>().Property<DateTime>("LastUpdated");
db.Entry(order).Property("LastUpdated").CurrentValue = DateTime.UtcNow;

// Audit interceptor
public class AuditInterceptor(TimeProvider clock) : SaveChangesInterceptor
{
    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(DbContextEventData e, InterceptionResult<int> r, CancellationToken ct = default)
    {
        foreach (var entry in e.Context!.ChangeTracker.Entries<IAuditable>())
            if (entry.State is EntityState.Added or EntityState.Modified) entry.Entity.UpdatedAt = clock.GetUtcNow();
        return base.SavingChangesAsync(e, r, ct);
    }
}

// SQL Server temporal tables (EF Core 6)
b.Entity<Product>().ToTable(t => t.IsTemporal());
var asOf = await db.Products.TemporalAsOf(DateTime.UtcNow.AddDays(-7)).ToListAsync();
```

### How it works

A global query filter is a `Where` that EF adds to every query for that entity, including queries through `Include`. That makes it ideal for soft delete and multi-tenant apps, where forgetting the filter even once would be a bug or a data leak. Interceptors are hooks around EF operations: before saving, before a command runs, when a connection opens. Shadow properties are columns EF knows about that your class does not expose. Temporal tables keep the full history of every row in SQL Server, so you can query the data as it was at any time.

### Common mistakes

- Reading the tenant ID for a filter from a static value. Filters must read it from the current context instance, or tenants see each other's data.
- Using `IgnoreQueryFilters()` in normal code paths. Keep it for admin screens and clearly named methods.
- Doing slow work such as HTTP calls inside an interceptor. It runs on every save.

### Real-world example

A SaaS app stores the tenant ID on every table. The context receives the current tenant from the logged-in user, a global filter adds `TenantId = @tenant` to every query, and an interceptor stamps the tenant ID on every new row. Developers cannot forget either step, and a code review only needs to check the few places that call `IgnoreQueryFilters`.

### Try it yourself

1. Add soft delete with an `IsDeleted` flag, a query filter, and an interceptor that turns `Remove` into an update.
2. Add a tenant filter and write a test that proves tenant A cannot read tenant B's orders.
3. Make `Products` temporal, change a price twice, and query the old prices with `TemporalAll`.
