---
title: Controller-based API
slug: controller-based-api
grade: Basic
priority: High
---

```csharp
[ApiController]
[Route("api/[controller]")]
public class OrdersController(IOrderService orders) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<OrderDto>>> List([FromQuery] OrderQuery q, CancellationToken ct) =>
        Ok(await orders.ListAsync(q, ct));

    [HttpGet("{id:int}")]
    [ProducesResponseType<OrderDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<OrderDto>> Get(int id, CancellationToken ct) =>
        await orders.GetAsync(id, ct) is { } dto ? dto : NotFound();

    [HttpPost]
    public async Task<ActionResult<OrderDto>> Create(CreateOrderRequest req, CancellationToken ct)
    {
        var dto = await orders.CreateAsync(req, ct);
        return CreatedAtAction(nameof(Get), new { id = dto.Id }, dto);   // 201 + Location
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct) =>
        await orders.DeleteAsync(id, ct) ? NoContent() : NotFound();
}
```

`[ApiController]` gives: attribute routing required, automatic **400 ValidationProblemDetails** when `ModelState` is invalid, binding-source inference (complex types from body, simple from route/query), ProblemDetails for error status codes.

### How it works

When a request arrives, **routing** matches the URL and method to an action, for example `GET api/orders/42` → `OrdersController.Get(42)`. **Model binding** fills the parameters: `id` from the route, `OrderQuery` from the query string, `CreateOrderRequest` from the JSON body. Then validation runs, filters run, the action runs, and the returned `ActionResult` is serialised to JSON with the right status code.

A controller instance is created for every request and disposed afterwards, so it is safe to inject scoped services such as a `DbContext`. Passing `CancellationToken` lets ASP.NET Core cancel your database query when the client disconnects.

### Common mistakes

- Putting business logic and EF queries straight into the action. Keep actions thin and move the work into a service you can unit test.
- Returning `Ok(dto)` after a create. Use `CreatedAtAction` so the client gets `201` and a `Location` header.
- Inheriting from `Controller` instead of `ControllerBase` in an API. `Controller` adds view support you don't need.
- Forgetting `[ApiController]`, then wondering why invalid models reach the action and bodies don't bind.

### Real-world example

In a typical company API, `OrdersController` has five or six actions of two lines each. Each one calls `IOrderService`, which owns the rules ("an order needs at least one line", "only open orders can be cancelled") and talks to the database. Tests cover the service directly. A few integration tests use `WebApplicationFactory` to call the real endpoints in memory.

### Try it yourself

1. Create `ProductsController` with list, get, create and delete actions that return 200, 201, 204 and 404 correctly.
2. Add `CancellationToken` to each action and pass it all the way to EF Core.
3. Write one integration test with `WebApplicationFactory<Program>` that checks a missing product returns 404.
