---
title: Configuration and secrets for .NET containers
slug: configuration-and-secrets-for-dotnet-containers
grade: Intermediate
priority: High
---

Build the image **once** and run the same image in every environment. Everything that differs between environments (connection strings, API keys, feature flags) comes from outside the image at runtime.

**Environment variables override appsettings.json.** Nested keys use a double underscore:

| appsettings.json key | Environment variable |
|---|---|
| `ConnectionStrings:Default` | `ConnectionStrings__Default` |
| `Smtp:Host` | `Smtp__Host` |
| `Logging:LogLevel:Default` | `Logging__LogLevel__Default` |

Useful built-in variables: `ASPNETCORE_ENVIRONMENT` (`Development`, `Staging`, `Production`) and `ASPNETCORE_HTTP_PORTS` (the .NET 8+ images listen on **8080** by default).

**Compose: `.env` vs `env_file`.** They do different jobs and are easy to mix up:

- A `.env` file next to `compose.yaml` fills in `${VARIABLES}` inside the compose file itself.
- `env_file: app.env` passes every line of that file into the container as environment variables.

Keep both out of Git and commit an `app.env.example` with placeholder values instead.

**Secrets as files.** Environment variables show up in `docker inspect` and crash dumps. For passwords, mount them as files:

```yaml
services:
  api:
    image: shop-api:1.0
    secrets:
      - db_password
secrets:
  db_password:
    file: ./secrets/db_password.txt   # mounted read-only at /run/secrets/db_password
```

```csharp
// Each file in the folder becomes a config key named after the file.
// package: Microsoft.Extensions.Configuration.KeyPerFile
builder.Configuration.AddKeyPerFile("/run/secrets", optional: true);
var password = builder.Configuration["db_password"];
```

In the cloud, use the platform's secret store instead: Azure Key Vault references in Container Apps or App Service, Kubernetes Secrets, or AWS Secrets Manager. Never put secrets in `ENV`, `ARG` or a copied file in the Dockerfile; they stay readable in the image layers forever.
