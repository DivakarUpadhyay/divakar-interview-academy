---
title: Middleware: built-in and custom
slug: middleware-built-in-and-custom
grade: Intermediate
priority: High
---

```csharp
public class CorrelationIdMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext ctx, ILogger<CorrelationIdMiddleware> log)
    {
        var id = ctx.Request.Headers["X-Correlation-Id"].FirstOrDefault() ?? Guid.NewGuid().ToString();
        ctx.Response.Headers["X-Correlation-Id"] = id;
        using (log.BeginScope(new Dictionary<string, object> { ["CorrelationId"] = id }))
            await next(ctx);
    }
}
app.UseMiddleware<CorrelationIdMiddleware>();

// inline
app.Use(async (ctx, next) => { /* before */ await next(ctx); /* after */ });
app.Run(async ctx => await ctx.Response.WriteAsync("terminal"));     // terminal: no next
app.Map("/health", b => b.Run(async c => await c.Response.WriteAsync("OK")));   // branch
```

`Use` can call `next`; `Run` is terminal; `Map`/`MapWhen` branch the pipeline. **Order matters**: e.g. `UseAuthentication` before `UseAuthorization`; CORS before auth; exception handler first.

### How it works

The pipeline is a chain of delegates. Each middleware gets the `HttpContext` and a `next` delegate. Code before `await next(ctx)` runs on the way in, and code after it runs on the way out, in reverse order. That is why the exception handler goes first: it wraps everything after it, so any exception thrown further down passes back through it.

The usual order is: exception handler, HSTS, HTTPS redirection, static files, routing, CORS, authentication, authorization, your own middleware, then the endpoints. A middleware class is created once (it behaves like a singleton), so inject scoped services into `InvokeAsync` parameters, not into the constructor.

### Common mistakes

- `UseAuthorization` before `UseAuthentication`: the user is never identified, so every protected endpoint returns 401.
- Injecting a scoped service (like `DbContext`) into a middleware constructor. It becomes a captured singleton.
- Writing to the response after `next` has already started sending it. You get "Headers are read-only, response has already started".
- Reading the request body in middleware without `ctx.Request.EnableBuffering()`, so the controller finds an empty body.

### Real-world example

Most production APIs have a correlation-id middleware like the one above. The gateway, the API and the services it calls all log the same id, so support can paste one id from an error screen into Seq or Application Insights and see every log line of that request across all services.

### Try it yourself

1. Write a middleware that logs method, path, status code and elapsed milliseconds for every request.
2. Put it before and after `UseExceptionHandler` and compare what it logs when an action throws.
3. Change it to skip `/health` requests.
