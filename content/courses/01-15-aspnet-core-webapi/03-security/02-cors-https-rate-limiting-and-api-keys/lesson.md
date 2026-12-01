---
title: CORS, HTTPS, rate limiting and API keys
slug: cors-https-rate-limiting-and-api-keys
grade: Intermediate
priority: High
---

```csharp
builder.Services.AddCors(o => o.AddPolicy("spa", p => p.WithOrigins("https://app.example.com")
    .AllowAnyHeader().AllowAnyMethod().AllowCredentials()));
app.UseCors("spa");

builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.AddFixedWindowLimiter("per-client", l => { l.PermitLimit = 100; l.Window = TimeSpan.FromMinutes(1); });
    // also: sliding window, token bucket, concurrency limiters; partition by user/IP with PartitionedRateLimiter
});
app.UseRateLimiter();
app.MapGet("/api/search", Search).RequireRateLimiting("per-client");
```

- **CORS** is a *browser* mechanism: the server tells browsers which other origins may call it (preflight `OPTIONS` for non-simple requests). It is not authentication: non-browser clients ignore it. Never `AllowAnyOrigin` with credentials (not allowed anyway).
- Other protections: HTTPS only, input validation, request size limits, API keys for partner identification (not as the only auth), secrets in Key Vault, security headers.

### How it works

Browsers block JavaScript on `app.example.com` from reading responses from `api.example.com` unless the API says it is allowed. For anything beyond simple requests, the browser first sends a **preflight** `OPTIONS` request asking which origins, methods and headers are allowed. The CORS middleware answers it and adds `Access-Control-Allow-Origin` to real responses. Call `UseCors` after `UseRouting` and before `UseAuthorization`, otherwise preflights get 401.

The rate limiter keeps counters per partition (per user, API key or IP). When a partition runs out of permits, requests get `429` until the window resets. Fixed window is simplest, sliding window smooths bursts at the window edges, token bucket allows short bursts, and concurrency limits how many requests run at the same time.

### Common mistakes

- "Fixing" CORS by allowing everything. CORS doesn't protect your API from curl or Postman, so it can't replace authentication.
- Partitioning rate limits by IP behind a load balancer without forwarded headers. Every client then shares the proxy's IP and one limit.
- Sending API keys in the query string, where they end up in server and proxy logs. Use a header.
- Testing CORS from Postman and concluding it works. Only a browser enforces CORS.

### Real-world example

A public search API allows 100 requests per minute per API key on the free plan and 2,000 on the paid plan, using `PartitionedRateLimiter` keyed by plan. Rejected calls get `429` with `Retry-After`, and the client SDK waits that long before trying again. The company's own web app is the only allowed CORS origin.

### Try it yourself

1. Call your API from a page on another port and read the CORS error in the browser console, then fix it with a named policy.
2. Add a token bucket limiter per user id and test it with a quick loop in PowerShell or bash.
3. Return a `Retry-After` header from `OnRejected`.
