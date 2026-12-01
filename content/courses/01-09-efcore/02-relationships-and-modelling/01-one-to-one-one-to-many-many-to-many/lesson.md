---
title: One-to-one, one-to-many, many-to-many
slug: one-to-one-one-to-many-many-to-many
grade: Intermediate
priority: High
---

```csharp
// One-to-many: Customer 1, * Order
b.Entity<Order>().HasOne(o => o.Customer).WithMany(c => c.Orders)
 .HasForeignKey(o => o.CustomerId).OnDelete(DeleteBehavior.Restrict);

// One-to-one: User 1, 1 Profile (dependent has the FK)
b.Entity<User>().HasOne(u => u.Profile).WithOne(p => p.User).HasForeignKey<Profile>(p => p.UserId);

// Many-to-many (EF Core 5+): skip navigations, join table created automatically
public class Student { public int Id { get; set; } public List<Course> Courses { get; set; } = []; }
public class Course  { public int Id { get; set; } public List<Student> Students { get; set; } = []; }

// Many-to-many with payload → explicit join entity
public class Enrollment { public int StudentId { get; set; } public int CourseId { get; set; } public DateTime EnrolledOn { get; set; } }
```

Delete behaviours: `Cascade` (default for required relationships), `Restrict`/`NoAction`, `SetNull`, `ClientSetNull`. SQL Server rejects multiple cascade paths: use `Restrict` on one.

### How it works

A relationship has a principal (the "one" side, for example `Customer`) and a dependent (the side that holds the foreign key, for example `Order`). EF needs to know which side owns the key; for one-to-many it is obvious, for one-to-one you tell it with `HasForeignKey<T>()`. Navigation properties are only for your C# code. In the database there is just a foreign key column and a constraint.

Delete behaviour decides what happens to dependents when the principal is deleted. With `Cascade` the database deletes the orders when a customer is deleted. With `Restrict` the delete fails while orders still exist, which is usually what business data needs.

### Common mistakes

- Leaving cascade delete on for business data. Deleting one customer silently deletes years of orders and invoices.
- Adding a plain many-to-many and later needing extra columns such as `EnrolledOn`. Plan an explicit join entity when the link itself has data.
- Making both navigations required in a one-to-one and then being unable to insert either row first.

### Real-world example

In an online shop `Order` to `OrderLine` is one-to-many with cascade delete, because lines mean nothing without their order. `Customer` to `Order` is one-to-many with `Restrict`, because orders are financial records and must survive. `Product` to `Tag` is many-to-many with no extra data, so the automatic join table is enough.

### Try it yourself

1. Model `Customer`, `Order`, `OrderLine` and `Product` with the delete rules above.
2. Try to delete a customer who has orders and read the exception.
3. Add `Student` and `Course` as many-to-many, then change it to an `Enrollment` entity with a `Grade` column.
