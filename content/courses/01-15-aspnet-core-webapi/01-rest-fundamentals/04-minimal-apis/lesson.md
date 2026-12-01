---
title: Minimal APIs
slug: minimal-apis
grade: Basic
priority: High
---

```csharp
var orders = app.MapGroup("/api/orders").WithTags("Orders").RequireAuthorization();

orders.MapGet("/", async (IOrderService svc, [AsParameters] OrderQuery q, CancellationToken ct) =>
    TypedResults.Ok(await svc.ListAsync(q, ct)));

orders.MapGet("/{id:int}", async Task<Results<Ok<OrderDto>, NotFound>> (int id, IOrderService svc, CancellationToken ct) =>
    await svc.GetAsync(id, ct) is { } dto ? TypedResults.Ok(dto) : TypedResults.NotFound());

orders.MapPost("/", async (CreateOrderRequest req, IOrderService svc, CancellationToken ct) =>
{
    var dto = await svc.CreateAsync(req, ct);
    return TypedResults.Created($"/api/orders/{dto.Id}", dto);
}).AddEndpointFilter<ValidationFilter<CreateOrderRequest>>();
```

| | Controllers | Minimal APIs |
|---|---|---|
| Style | Classes + attributes | Lambdas/handlers in code |
| Filters | MVC filters | Endpoint filters |
| Model validation | Automatic with `[ApiController]` | .NET 10 `AddValidation()` or FluentValidation/filters |
| Native AOT | Not supported | Supported |
| Best for | Large APIs, teams used to MVC | Microservices, small/fast APIs |

### How it works

Minimal APIs map a route straight to a delegate. ASP.NET Core looks at the lambda's parameters at startup and generates the binding code: route values, query string, JSON body and services from DI are all inferred. There is no controller class, no action selection and less reflection, which makes startup faster and allows Native AOT.

`MapGroup` gives a set of endpoints a shared prefix, tags, auth rules and filters, so a large API still stays organised. `TypedResults` and `Results<Ok<T>, NotFound>` tell OpenAPI exactly which responses an endpoint can return.

### Common mistakes

- Writing every endpoint in `Program.cs`. Put each feature in its own static class with a `MapOrderEndpoints(this IEndpointRouteBuilder app)` extension method.
- Using `Results.Ok` instead of `TypedResults.Ok`. Both work, but only typed results describe the response type for OpenAPI and tests.
- Assuming validation happens automatically. Before .NET 10 you need a filter or FluentValidation; in .NET 10 call `builder.Services.AddValidation()`.

### Real-world example

A small notification microservice has eight endpoints. With Minimal APIs it is one `Program.cs` plus two endpoint files. It is published with Native AOT into a small container that starts in milliseconds, which matters when Kubernetes scales it from 2 to 20 pods at peak time.

### Try it yourself

1. Rewrite the products controller from the previous lesson as a `MapGroup("/api/products")` with typed results.
2. Move the endpoints into `ProductEndpoints.cs` with an extension method and call it from `Program.cs`.
3. Open `/openapi/v1.json` and check that the 404 response is documented.
