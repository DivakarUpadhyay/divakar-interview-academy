---
title: Global error handling with ProblemDetails
slug: global-error-handling-with-problemdetails
grade: Intermediate
priority: High
---

```csharp
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();

public class GlobalExceptionHandler(ILogger<GlobalExceptionHandler> log, IProblemDetailsService pd) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception ex, CancellationToken ct)
    {
        var (status, title) = ex switch
        {
            NotFoundException => (404, "Not found"),
            ValidationException => (400, "Validation failed"),
            ConflictException => (409, "Conflict"),
            _ => (500, "Unexpected error")
        };
        if (status == 500) log.LogError(ex, "Unhandled exception");
        ctx.Response.StatusCode = status;
        return await pd.TryWriteAsync(new() { HttpContext = ctx, ProblemDetails = { Status = status, Title = title }, Exception = ex });
    }
}
app.UseExceptionHandler();
app.UseStatusCodePages();
```

**ProblemDetails** (RFC 9457, formerly 7807) is the standard JSON error shape: `type`, `title`, `status`, `detail`, `instance`, plus extensions such as `traceId` and `errors`.

### How it works

`UseExceptionHandler` catches any unhandled exception from the rest of the pipeline. It clears the response and calls your registered `IExceptionHandler`s in order until one returns `true`. `IProblemDetailsService` writes the standard JSON error, and `AddProblemDetails` makes the plain status codes your API returns (400, 404, 409) use the same shape. Clients then need one error parser, not one per endpoint.

### Common mistakes

- `try/catch` in every action. It duplicates code and still misses exceptions thrown in filters and middleware.
- Sending `ex.ToString()` or stack traces to clients in production. That leaks internal details; log them and return a `traceId` instead.
- Using exceptions for normal flow. A missing product is an expected case; return `NotFound()` rather than throwing in a hot path.
- Logging the same exception at every layer. Log it once, in the global handler.

### Real-world example

A customer reports "the app says something went wrong". The error JSON they see includes `"traceId": "00-4bf92f...-01"`. Support searches that id in Application Insights and finds the exact SQL timeout and the line that threw it, without ever showing the stack trace to the customer.

### Try it yourself

1. Add the handler above and make an endpoint throw `NotFoundException`. Check you get a 404 ProblemDetails.
2. Add `traceId` as an extension field: `ProblemDetails.Extensions["traceId"] = Activity.Current?.Id ?? ctx.TraceIdentifier`.
3. Return the stack trace only when `IHostEnvironment.IsDevelopment()` is true.
