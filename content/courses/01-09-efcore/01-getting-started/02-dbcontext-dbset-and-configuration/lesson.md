---
title: DbContext, DbSet and configuration
slug: dbcontext-dbset-and-configuration
grade: Basic
priority: High
---

```csharp
public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Order> Orders => Set<Order>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);   // IEntityTypeConfiguration<T> classes
    }
}

public class Customer
{
    public int Id { get; set; }                               // convention: primary key
    public required string Name { get; set; }
    public string? Email { get; set; }
    public List<Order> Orders { get; set; } = [];             // navigation (one-to-many)
}

public class Order
{
    public int Id { get; set; }
    public int CustomerId { get; set; }                       // foreign key by convention
    public Customer Customer { get; set; } = null!;
    public decimal Total { get; set; }
    public DateTime CreatedAt { get; set; }
}

// Program.cs
builder.Services.AddDbContext<AppDbContext>(o =>
    o.UseSqlServer(builder.Configuration.GetConnectionString("Db"), sql => sql.EnableRetryOnFailure()));
```

`AddDbContextPool` reuses context instances for high-throughput apps; `AddDbContextFactory` + `IDbContextFactory<T>` for Blazor Server, background services and parallel work.

### How it works

`DbContext` is your session with the database. It holds the connection settings, the model (what classes map to what tables) and the change tracker (which objects you loaded and what you changed). Each `DbSet<T>` is a door into one table: you query through it and add or remove entities through it.

Building the model is expensive, so EF builds it once per context type and caches it. Creating a new `DbContext` instance is cheap. That is why the normal pattern is one short-lived context per web request, registered as scoped in dependency injection.

### Common mistakes

- Registering the context as a singleton. One context shared by every request means shared change tracking, thread-safety errors and memory that only grows.
- Using one context from several threads at once, for example with `Task.WhenAll` over several queries. You get "A second operation was started on this context instance".
- Putting the connection string in code. Keep it in `appsettings.json` for development and in user secrets, environment variables or Key Vault for real environments.

### Real-world example

In a typical ASP.NET Core API the controller or service gets `AppDbContext` from the constructor, runs one or two queries, calls `SaveChangesAsync` once and returns. The container disposes the context when the request ends. Background jobs are different: they live longer than a request, so they ask an `IDbContextFactory<AppDbContext>` for a fresh context per unit of work.

### Try it yourself

1. Register `AppDbContext` with `AddDbContext` and inject it into a minimal API endpoint.
2. Write a `BackgroundService` that cleans old rows every minute. Use `AddDbContextFactory` and create a new context inside each loop.
3. Try injecting the scoped context straight into the `BackgroundService` and read the error you get. Explain it in one sentence.
