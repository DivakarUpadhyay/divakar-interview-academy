---
title: Classes, structs, records and enums
slug: classes-structs-records-and-enums
grade: Basic
priority: High
---

```csharp
public class Customer                       // reference type, identity semantics
{
    public int Id { get; init; }
    public required string Name { get; set; }  // required (C# 11)
}

public struct Money(decimal amount, string currency)   // value type; primary constructor (C# 12)
{
    public decimal Amount { get; } = amount;
    public string Currency { get; } = currency;
}

public record Order(int Id, decimal Total);  // reference type with VALUE equality
public record struct Coord(double Lat, double Lng);

public enum Status { Pending = 1, Shipped = 2, Delivered = 3 }

[Flags] public enum Perm { None = 0, Read = 1, Write = 2, Delete = 4 }
var p = Perm.Read | Perm.Write;
bool canWrite = p.HasFlag(Perm.Write);

var o1 = new Order(1, 100);
var o2 = o1 with { Total = 120 };   // non-destructive copy
Console.WriteLine(o1 == new Order(1, 100)); // True: value equality
```

**Choose:** class for entities with identity/behaviour; struct for small immutable values (< ~16 bytes, no inheritance); record for DTOs and immutable data compared by value.

### How it works

A **class** gives you a reference type with identity: two objects with the same data are still two different objects. A **struct** is a value type: it is copied on assignment and compared by its data. A **record** is a class (or `record struct`) where the compiler writes value equality, `ToString()`, deconstruction and `with` copying for you, so two records with the same values are equal.

An **enum** is a set of named constants stored as an integer (`int` by default). The name exists for you; the database and JSON usually see the number unless you tell the serializer to use names.

### Common mistakes

- Using records for EF Core entities. Entities need identity and change tracking, while records compare by value and encourage replacing objects with `with`. Records are great for DTOs and messages.
- Casting any number to an enum: `(Status)99` is allowed and gives a value that isn't defined. Check with `Enum.IsDefined` when the number comes from outside.
- Changing enum numbers after release. The database still holds the old numbers, so existing rows get the wrong meaning.
- Forgetting `[Flags]` and powers of two (1, 2, 4, 8) when values can be combined.

### Real-world example

In an API, `Order` is a class that EF Core tracks, `OrderDto` is a `record` returned to clients, `Money` is a small struct holding amount and currency, and `OrderStatus` is an enum stored as an int with explicit values that never change. Each kind of type is used for what it is good at.

### Try it yourself

1. Write `Product` as a class and as a record, create two objects with the same data and compare them with `==`.
2. Use `with` to make a discounted copy of a record without changing the original.
3. Create a `[Flags]` enum for file permissions and check a combined value with `HasFlag`.
