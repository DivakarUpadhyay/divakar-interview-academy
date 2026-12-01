---
title: DTOs, validation and mapping
slug: dtos-validation-and-mapping
grade: Intermediate
priority: High
---

- Never expose EF entities directly: use **request/response DTOs** (records) to avoid over-posting, circular references and leaking internal fields.
- Validate with data annotations, **FluentValidation**, or .NET 10 Minimal API validation.
- Map with hand-written mapping/extension methods, **Mapperly** (source generator) or AutoMapper (commercial licence since v15, 2025).

```csharp
public record CreateOrderRequest([Required] int CustomerId, [MinLength(1)] List<OrderLineRequest> Lines);
public record OrderDto(int Id, string Customer, decimal Total, string Status);

public static class OrderMapping
{
    public static OrderDto ToDto(this Order o) => new(o.Id, o.Customer.Name, o.Total, o.Status.ToString());
}

public class CreateOrderValidator : AbstractValidator<CreateOrderRequest>
{
    public CreateOrderValidator() { RuleFor(x => x.CustomerId).GreaterThan(0); RuleForEach(x => x.Lines).ChildRules(l => l.RuleFor(x => x.Qty).InclusiveBetween(1, 100)); }
}
```

### How it works

A DTO is the contract you promise clients. Your entities can change (rename a column, add an internal flag) while the DTO stays the same, so clients don't break. Request DTOs also decide which fields a client is allowed to send. If you bind straight to an `Order` entity, a client can post `"status": "Paid"` or `"total": 0` and EF will save it; this is **over-posting**.

Validation should happen at the edge, before your service runs: `[ApiController]` checks data annotations automatically, FluentValidation handles rules that need code or the database, and the service still enforces business rules that depend on state.

### Common mistakes

- One DTO for create, update and read. They need different fields (no `Id` on create, read-only fields on read).
- Mapping with AutoMapper "by convention" and then debugging a field that silently stayed null. Hand-written or source-generated mappings fail at compile time instead.
- Validating only in the browser. Anyone can call the API with curl.
- Mapping after `ToListAsync()`. Project in the query with `Select(...)` so SQL fetches only the columns the DTO needs.

### Real-world example

A HR system's `Employee` entity has `Salary`, `BankAccount` and `NationalId`. The public `/api/employees` endpoint returns `EmployeeSummaryDto(Id, Name, Department)`. Only a payroll endpoint with its own policy returns the sensitive fields. Without DTOs, one careless `return Ok(employee)` would expose everyone's salary.

### Try it yourself

1. Create separate `CreateProductRequest`, `UpdateProductRequest` and `ProductDto` records.
2. Add a FluentValidation rule that the product name is unique (check the database).
3. Rewrite one list query to project with `Select` and compare the generated SQL in the logs.
