---
title: HttpClient correctly: IHttpClientFactory and resilience
slug: httpclient-correctly-ihttpclientfactory-and-resilience
grade: Advanced
priority: High
---

```csharp
builder.Services.AddHttpClient<IWeatherClient, WeatherClient>(c =>
{
    c.BaseAddress = new Uri("https://api.weather.example/");
    c.Timeout = TimeSpan.FromSeconds(10);
}).AddStandardResilienceHandler();

public class WeatherClient(HttpClient http) : IWeatherClient
{
    public Task<Forecast?> GetAsync(string city, CancellationToken ct) =>
        http.GetFromJsonAsync<Forecast>($"forecast?city={Uri.EscapeDataString(city)}", ct);
}
```

- `new HttpClient()` per request → **socket exhaustion** (sockets stay in TIME_WAIT). One static `HttpClient` forever → stale DNS.
- `IHttpClientFactory` pools and recycles `HttpMessageHandler`s (default lifetime 2 minutes): solves both. (Alternatively a singleton `HttpClient` with `SocketsHttpHandler.PooledConnectionLifetime`.)

### How it works

`HttpClient` itself is a thin wrapper. The expensive part is the handler underneath, which owns the TCP connections. The factory keeps handlers in a pool and recycles each one after its lifetime (2 minutes by default), so connections are reused but DNS changes are still picked up. Typed clients (`AddHttpClient<IWeatherClient, WeatherClient>`) get a configured `HttpClient` injected and keep all calls to one API in one class.

`AddStandardResilienceHandler()` adds a ready-made pipeline: a rate limiter, a total timeout, retries with exponential backoff and jitter, a circuit breaker and a per-attempt timeout. When the remote API is down, the circuit breaker stops you from sending thousands of doomed requests and lets it recover.

### Common mistakes

- `using var client = new HttpClient()` inside a method that runs on every request. Under load you run out of sockets.
- Retrying `POST` calls that aren't idempotent, so a slow payment call gets charged twice. Use `options.Retry.DisableForUnsafeHttpMethods()` or idempotency keys.
- Relying on the default 100-second `HttpClient.Timeout`. One slow dependency then ties up your threads and makes your own API slow.
- Not passing `CancellationToken`, so calls keep running after the user has left.

### Real-world example

A checkout API calls a tax service, a stock service and a payment provider. Each has its own typed client and timeout. When the tax service starts failing, the circuit breaker opens after a burst of errors and checkout uses a cached tax table for a few minutes instead of hanging. The incident becomes a log warning instead of an outage.

### Try it yourself

1. Create a typed client for a public API (for example a weather or currency API) with a base address and a 5-second timeout.
2. Add `AddStandardResilienceHandler()` and point it at an endpoint that fails half the time; watch the retries in the logs.
3. Disable retries for POST and explain why in a code comment.
