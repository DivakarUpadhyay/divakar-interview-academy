---
title: Owned types, complex types, value conversions and inheritance
slug: owned-types-complex-types-value-conversions-and-inheritance
grade: Intermediate
priority: Medium
---

```csharp
// Value object stored in the owner's table (Address_City, Address_Street columns)
b.Entity<Customer>().OwnsOne(c => c.Address);           // owned entity
b.Entity<Customer>().ComplexProperty(c => c.Address);    // EF Core 8 complex type (true value semantics)

// Enum stored as string
b.Entity<Order>().Property(o => o.Status).HasConversion<string>().HasMaxLength(20);

// JSON column (EF Core 7+)
b.Entity<Order>().OwnsOne(o => o.Metadata, m => m.ToJson());
```

Inheritance strategies:

| Strategy | Tables | Pros/cons |
|---|---|---|
| **TPH**: Table per Hierarchy (default) | One table + discriminator column | Fastest queries; nullable columns |
| **TPT**: Table per Type | Base table + one per derived type | Normalised; joins make it slower |
| **TPC**: Table per Concrete type (EF 7) | One table per concrete class | No joins for concrete queries; IDs must be unique across tables |

### How it works

Owned and complex types let you keep small value objects such as `Address` or `Money` as real classes in C# while storing their fields as columns in the owner's table. Value conversions change how one property is stored, for example an enum saved as readable text instead of a number. Inheritance mapping decides how a class hierarchy such as `Payment`, `CardPayment` and `BankPayment` is laid out in tables.

### Common mistakes

- Storing enums as integers and later reordering the enum members. Every stored value now means something else. Text conversion avoids this.
- Picking TPT because it looks tidy, then finding every query joins five tables. Start with TPH unless you have a clear reason.
- Putting large, frequently filtered data in JSON columns. JSON is good for flexible extras, not for fields you search on every request.

### Try it yourself

1. Add an `Address` value object to `Customer` with `ComplexProperty` and check the column names.
2. Store `OrderStatus` as a string and confirm the column shows `Paid`, `Shipped` and so on.
3. Map `Payment` with TPH, then switch it to TPC and compare the tables and the SQL for `db.Payments.ToList()`.
