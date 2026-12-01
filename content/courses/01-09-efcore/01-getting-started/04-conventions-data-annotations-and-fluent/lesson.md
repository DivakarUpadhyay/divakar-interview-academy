---
title: Conventions, data annotations and Fluent API
slug: conventions-data-annotations-and-fluent-api
grade: Basic
priority: High
---

Configuration precedence: **Fluent API > Data Annotations > Conventions**.

```csharp
// Data annotations
public class Product
{
    public int Id { get; set; }
    [Required, MaxLength(200)] public string Name { get; set; } = "";
    [Column(TypeName = "decimal(18,2)")] public decimal Price { get; set; }
    [Timestamp] public byte[] RowVersion { get; set; } = [];
}

// Fluent API (keeps entities clean; more powerful)
public class ProductConfig : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> b)
    {
        b.ToTable("Products", "catalog");
        b.HasKey(p => p.Id);
        b.Property(p => p.Name).IsRequired().HasMaxLength(200);
        b.Property(p => p.Price).HasPrecision(18, 2);
        b.HasIndex(p => p.Name).IsUnique();
        b.Property(p => p.RowVersion).IsRowVersion();
        b.HasQueryFilter(p => !p.IsDeleted);                  // global query filter (soft delete)
    }
}
```

Fluent-only features: composite keys (`HasKey(x => new { x.A, x.B })`), indexes, sequences, table splitting, owned types, value conversions, query filters, seed data (`HasData`), inheritance mapping.

### How it works

EF builds the model in three passes. First conventions guess everything they can: a property called `Id` is the key, `CustomerId` next to a `Customer` navigation is the foreign key, `string` becomes `nvarchar(max)`. Then data annotations on your classes override the guesses. Last, Fluent API code in `OnModelCreating` overrides both. Knowing this order explains most "why did EF do that?" surprises.

### Common mistakes

- Leaving strings without a maximum length. `nvarchar(max)` columns cannot be indexed normally and waste memory grants in big queries.
- Forgetting decimal precision. Without `HasPrecision(18, 2)` EF warns you and SQL Server may round money values.
- Spreading configuration across annotations and Fluent API for the same property. Pick one style per project; most teams use Fluent API in `IEntityTypeConfiguration<T>` classes so entities stay plain.

### Try it yourself

1. Map a `Product` with only conventions and look at the generated table.
2. Add a configuration class that sets the table name, max lengths, decimal precision and a unique index on `Sku`.
3. Create a migration and compare the two table definitions.
