---
title: Testing code that uses EF Core
slug: testing-code-that-uses-ef-core
grade: Intermediate
priority: Medium
---

- **In-Memory provider**: fast but not relational (no SQL, no constraints, no transactions); Microsoft discourages it for testing DB behaviour.
- **SQLite in-memory** (`DataSource=:memory:`), relational, fast; some SQL Server differences.
- **Testcontainers** with real SQL Server: most accurate; slower startup (share one container per test run, reset with Respawn).
- Or hide EF behind repositories and mock those for unit tests of business logic.

### How to choose

Ask what you are testing. If it is business logic that happens to save data, hide the data access behind an interface and unit test the logic with a fake. If it is the query itself, the mapping or a constraint, you need a real relational database, because only a real database enforces keys, runs your SQL and behaves like production.

### A practical setup

Many teams use Testcontainers to start one SQL Server container for the whole test run, apply migrations once, and reset data between tests with Respawn. Tests stay realistic and the suite still finishes in a minute or two.

```csharp
public class DbFixture : IAsyncLifetime
{
    private readonly MsSqlContainer _sql = new MsSqlBuilder().Build();
    public AppDbContext CreateContext() =>
        new(new DbContextOptionsBuilder<AppDbContext>().UseSqlServer(_sql.GetConnectionString()).Options);

    public async Task InitializeAsync()
    {
        await _sql.StartAsync();
        await using var db = CreateContext();
        await db.Database.MigrateAsync();
    }
    public Task DisposeAsync() => _sql.DisposeAsync().AsTask();
}
```

### Common mistakes

- Testing with the In-Memory provider and trusting the result. It ignores unique indexes, foreign keys and transactions, so tests pass while production fails.
- Sharing data between tests so they only pass in a certain order.
- Mocking `DbSet` with a mocking library. It is painful and does not prove the query works.

### Try it yourself

1. Write a test that inserts two products with the same unique `Sku`. Run it with the In-Memory provider, then with SQLite or Testcontainers, and compare.
2. Build the fixture above and write three tests for an order service.
3. Add Respawn and make the tests run in any order.
