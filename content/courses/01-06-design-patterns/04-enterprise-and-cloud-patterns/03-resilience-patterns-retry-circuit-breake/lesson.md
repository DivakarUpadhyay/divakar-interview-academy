---
title: Resilience patterns: Retry, Circuit Breaker, Timeout, Bulkhead
slug: resilience-patterns-retry-circuit-breaker-timeout-bulkhead
grade: Advanced
priority: High
---

```csharp
// .NET 8+: Microsoft.Extensions.Http.Resilience (built on Polly v8)
builder.Services.AddHttpClient<IPaymentClient, PaymentClient>(c => c.BaseAddress = new Uri("https://pay.example"))
    .AddStandardResilienceHandler();   // rate limiter, total timeout, retry (exponential + jitter), circuit breaker, attempt timeout
```

- **Retry**: transient failures; use exponential backoff + jitter; only for idempotent operations.
- **Circuit Breaker**: after N failures, stop calling for a period (open), then test (half-open), then close.
- **Timeout**: never wait forever.
- **Bulkhead**: isolate resources so one slow dependency can't exhaust all threads/connections.
- **Fallback**: default/cached response when everything fails.
