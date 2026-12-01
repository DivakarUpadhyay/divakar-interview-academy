---
title: Add, update, delete and SaveChanges
slug: add-update-delete-and-savechanges
grade: Basic
priority: High
---

```csharp
// Add
db.Customers.Add(new Customer { Name = "Acme" });
await db.SaveChangesAsync(ct);

// Update: tracked (connected) scenario
var p = await db.Products.FindAsync(id);
p!.Price = 499;                                 // change tracker notices
await db.SaveChangesAsync(ct);                  // UPDATE Products SET Price = @p0 WHERE Id = @p1

// Update: disconnected (e.g. DTO from API)
db.Products.Update(product);                     // marks ALL properties modified
db.Entry(product).Property(x => x.Price).IsModified = true;   // or mark only specific ones

// Delete
db.Products.Remove(p);
await db.SaveChangesAsync(ct);
```

`SaveChanges` wraps all pending changes in **one transaction** and batches statements (SQL Server default batch up to 42 statements). Interceptors (`SaveChangesInterceptor`) or overriding `SaveChangesAsync` are common for audit fields (`CreatedAt`, `ModifiedBy`).

### How it works

`Add`, `Update` and `Remove` do not touch the database. They only change entity states in the change tracker. `SaveChangesAsync` is the moment EF compares snapshots, works out the needed statements, orders them so foreign keys are satisfied, and runs them in one transaction. If any statement fails, all of them roll back.

### Common mistakes

- Calling `SaveChanges` inside a loop. Every call is a round trip and its own transaction. Make the changes, then save once.
- Using `Update(entity)` with a DTO mapped from a form. It marks every column modified, so fields the form did not send get overwritten with defaults.
- Forgetting that `Remove` on a principal may cascade to dependents.

### Real-world example

An "edit customer" API usually loads the customer, copies only the allowed fields from the request DTO, and saves. EF then updates only the columns that actually changed. Audit fields like `UpdatedAt` and `UpdatedBy` are filled in one place by an interceptor, so no endpoint can forget them.

### Try it yourself

1. Insert 1,000 rows calling `SaveChanges` after each, then again with one `SaveChanges` at the end. Compare the time.
2. Update a customer through `Update(dto)` and through load-and-copy. Compare the generated `UPDATE` statements.
3. Add an interceptor that sets `CreatedAt` and `UpdatedAt` for every entity that implements `IAuditable`.
