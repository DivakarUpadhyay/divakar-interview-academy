---
title: Chain of Responsibility (and ASP.NET Core middleware)
slug: chain-of-responsibility-and-aspdotnet-core-middleware
grade: Intermediate
priority: High
---

Pass a request along a chain of handlers; each handles it or passes it on.

```csharp
app.Use(async (context, next) =>
{
    var sw = Stopwatch.StartNew();
    await next(context);                         // pass to the next handler
    context.Response.Headers["X-Elapsed-Ms"] = sw.ElapsedMilliseconds.ToString();
});
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
```

Other examples: `HttpClient` `DelegatingHandler` pipeline, MediatR pipeline behaviours, approval workflows (Team Lead → Manager → Director by amount).
