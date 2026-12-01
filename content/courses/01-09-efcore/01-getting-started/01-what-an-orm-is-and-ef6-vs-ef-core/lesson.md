---
title: What an ORM is, and EF6 vs EF Core
slug: what-an-orm-is-and-ef6-vs-ef-core
grade: Basic
priority: High
---

An **ORM** (object-relational mapper) maps classes to tables and objects to rows, generating SQL so you work with C# objects and LINQ instead of `DataReader` loops. Entity Framework is Microsoft's ORM, in two generations:

| | **Entity Framework 6 (EF6)** | **EF Core** |
|---|---|---|
| Released | EF 1 (2008, .NET 3.5 SP1) → EF 4.1 Code First (2011) → **EF6 (2013)**, 6.4/6.5 last | 2016 (1.0) → **EF Core 10 (2025)** |
| Runs on | .NET Framework (EF 6.3+ also on .NET Core 3.1+/.NET 5+) | .NET Core / .NET 5+ only |
| Status | Maintenance only (bug/security fixes) | Active: new features every year |
| Modelling | **EDMX designer** (Database First / Model First, XML model: CSDL + SSDL + MSL) or Code First | Code First only (plus **reverse engineering** with `dotnet ef dbcontext scaffold`) |
| Context API | `DbContext` (wrapper over the older `ObjectContext`) | `DbContext` only |
| Lazy loading | On by default (virtual navigation properties) | Off by default (opt-in proxies) |
| Performance | Slower | Much faster (compiled queries, batching, no-tracking, split queries) |
| Extras | Spatial, entity splitting, stored-proc mapping in EDMX | Global query filters, owned/complex types, JSON columns, bulk `ExecuteUpdate/ExecuteDelete`, temporal tables, interceptors, many providers (SQL Server, PostgreSQL, SQLite, Cosmos DB) |

**EF6 Database First with EDMX (legacy apps):** Add → ADO.NET Entity Data Model → "EF Designer from database" → pick tables/procedures → Visual Studio generates `ShopModel.edmx` (diagram) + T4 templates that generate entity classes and a `ShopEntities : DbContext`. Changing the database means "Update Model from Database" in the designer. The connection string contains metadata (`metadata=res://*/ShopModel.csdl|...;provider=System.Data.SqlClient;provider connection string="..."`).

```csharp
// EF6 (System.Data.Entity): .NET Framework MVC 5 / Web Forms
using (var db = new ShopEntities())
{
    var orders = db.Orders.Include(o => o.Customer).Where(o => o.Total > 1000).ToList();   // Include(lambda) needs System.Data.Entity
    db.Orders.Add(new Order { CustomerId = 42, Total = 4500 });
    db.SaveChanges();
}
```

```csharp
// EF Core (Microsoft.EntityFrameworkCore): same idea, modern API
await using var db = new ShopDbContext(options);
var orders = await db.Orders.Include(o => o.Customer).Where(o => o.Total > 1000).AsNoTracking().ToListAsync();
```

**Migrating EF6 → EF Core:** move EDMX models to code-first classes (scaffold from the database), replace `System.Data.Entity` namespaces, review lazy-loading assumptions (add explicit `Include`), re-test queries that EF Core translates differently (client evaluation is no longer silent), replace EF6-only features (EDMX stored-procedure mapping, entity splitting differences), and adopt EF Core migrations from a baseline.

> **Interview tip:** "Code First vs Database First": Code First, classes are the source of truth and migrations create/alter the database; Database First, the existing database is the source of truth and the model is generated from it (EDMX in EF6, scaffolding in EF Core).

### How it works

Without an ORM you open a connection, write the SQL yourself, run it, then loop over a `SqlDataReader` and copy each column into an object by hand. That works, but the copying code is boring, easy to get wrong and has to change every time a column changes. An ORM does that mapping for you. You describe your classes once, and EF builds the SQL, sends parameters safely and turns rows back into objects.

The price you pay is control. EF decides what SQL to send, so you need to know how to read the SQL it produces. A good EF developer is someone who can look at a LINQ query and roughly guess the SQL before running it.

### Common mistakes

- Thinking an ORM means you no longer need to know SQL. You still need indexes, joins and execution plans; EF only writes the statements.
- Mixing EF6 and EF Core namespaces in one project. `System.Data.Entity` is EF6, `Microsoft.EntityFrameworkCore` is EF Core, and their `Include` methods are different.
- Moving an old app from EF6 to EF Core without checking lazy loading. Pages that "just worked" in EF6 suddenly have null navigation properties.

### Try it yourself

1. Create a console app, add `Microsoft.EntityFrameworkCore.Sqlite`, and map one `Book` class with `Id`, `Title` and `Price`.
2. Insert three books and read them back with `Where(b => b.Price > 10)`.
3. Turn on logging with `optionsBuilder.LogTo(Console.WriteLine)` and read the SQL EF sent. Write down how your LINQ became SQL.
