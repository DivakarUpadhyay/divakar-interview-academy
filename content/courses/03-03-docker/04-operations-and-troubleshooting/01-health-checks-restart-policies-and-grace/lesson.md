---
title: Health checks, restart policies and graceful shutdown
slug: health-checks-restart-policies-and-graceful-shutdown
grade: Intermediate
priority: High
---

A container being "running" doesn't mean your app works. Health checks tell Docker (or Kubernetes) whether the app can actually serve requests, restart policies decide what happens when it crashes, and graceful shutdown makes sure in-flight requests finish when you deploy.

**1. Expose a health endpoint in ASP.NET Core**

```csharp
builder.Services.AddHealthChecks()
    .AddDbContextCheck<ShopDbContext>();   // package: Microsoft.Extensions.Diagnostics.HealthChecks.EntityFrameworkCore

var app = builder.Build();
app.MapHealthChecks("/health");            // 200 Healthy, 503 Unhealthy
```

Keep the check cheap: it runs every few seconds. Check the things the app can't work without (database, cache), not every downstream API.

**2. Let Docker or Compose call it**

```yaml
services:
  api:
    image: shop-api:1.0
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/health"]
      interval: 15s
      timeout: 3s
      retries: 3
      start_period: 20s     # give the app time to start before failures count
    stop_grace_period: 40s
```

The official `aspnet` images don't include `curl`. Either install it in your final stage (`RUN apt-get update && apt-get install -y curl`), or skip the container-level check and let the platform probe the endpoint (Kubernetes liveness/readiness probes, Azure Container Apps health probes). Chiseled images have no shell at all, so platform probes are the only option there.

**3. Restart policies**

| Policy | Behaviour |
|---|---|
| `no` | Default. Never restart |
| `on-failure[:5]` | Restart only when the process exits with a non-zero code, optionally at most 5 times |
| `always` | Always restart, also after the Docker daemon restarts |
| `unless-stopped` | Like `always`, but stays stopped if you stopped it yourself |

**4. Graceful shutdown**

`docker stop` sends **SIGTERM**, waits (10 seconds by default), then sends SIGKILL. ASP.NET Core handles SIGTERM: it stops accepting new requests and waits for running ones to finish, up to `HostOptions.ShutdownTimeout` (30 seconds by default in current .NET). If Docker's wait is shorter than the app's, requests get cut off mid-way, so set `stop_grace_period` (Compose) or `docker stop -t 40` longer than the app's timeout.

Use the **exec form** `ENTRYPOINT ["dotnet", "Shop.Api.dll"]`. The shell form (`ENTRYPOINT dotnet Shop.Api.dll`) wraps your app in `/bin/sh`, which doesn't forward SIGTERM, so the app gets killed after the timeout instead of shutting down cleanly.
