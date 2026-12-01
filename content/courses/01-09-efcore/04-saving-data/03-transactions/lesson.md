---
title: Transactions
slug: transactions
grade: Intermediate
priority: High
---

```csharp
await using var tx = await db.Database.BeginTransactionAsync(ct);
try
{
    db.Orders.Add(order);
    await db.SaveChangesAsync(ct);                      // gets order.Id

    await db.Inventory.Where(i => i.ProductId == pid).ExecuteUpdateAsync(s => s.SetProperty(i => i.Qty, i => i.Qty - qty), ct);
    await tx.CommitAsync(ct);
}
catch
{
    await tx.RollbackAsync(ct);
    throw;
}
```

With `EnableRetryOnFailure`, user-initiated transactions must run inside an execution strategy: `await db.Database.CreateExecutionStrategy().ExecuteAsync(async () => { ... })`. Savepoints are created automatically by `SaveChanges` inside an explicit transaction.

### How it works

Every `SaveChanges` call is already one transaction. You need an explicit transaction only when several separate operations must succeed or fail together, for example a `SaveChanges` plus an `ExecuteUpdate`, or two `SaveChanges` calls where the second needs an ID from the first.

With retry on failure turned on, EF may replay your work after a transient network error. A hand-written transaction cannot be replayed halfway through, so EF asks you to wrap it in an execution strategy that can retry the whole block.

### Common mistakes

- Keeping a transaction open while calling an external API or waiting for a user. Locks are held the whole time and other requests queue up.
- Opening a transaction and using a second `DbContext` inside it. The second context does not join the transaction unless you share the connection.
- Swallowing the exception in `catch` after the rollback, so the caller thinks the order was saved.

### Try it yourself

1. Place an order and reduce stock in one transaction. Force an exception before commit and confirm neither change is saved.
2. Turn on `EnableRetryOnFailure`, run the same code, and read the error. Fix it with `CreateExecutionStrategy`.
3. Look at the locks in SQL Server with `sys.dm_tran_locks` while the transaction is open.
