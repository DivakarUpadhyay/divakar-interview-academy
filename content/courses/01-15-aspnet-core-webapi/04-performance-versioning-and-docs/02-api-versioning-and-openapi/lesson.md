---
title: API versioning and OpenAPI
slug: api-versioning-and-openapi
grade: Intermediate
priority: High
---

```csharp
// Asp.Versioning.Http / Asp.Versioning.Mvc packages
builder.Services.AddApiVersioning(o =>
{
    o.DefaultApiVersion = new ApiVersion(1, 0);
    o.AssumeDefaultVersionWhenUnspecified = true;
    o.ReportApiVersions = true;                         // api-supported-versions header
    o.ApiVersionReader = new UrlSegmentApiVersionReader();
});

[ApiVersion("1.0")][ApiVersion("2.0")]
[Route("api/v{version:apiVersion}/orders")]
public class OrdersController : ControllerBase { [HttpGet, MapToApiVersion("2.0")] public IActionResult GetV2() => Ok(); }

// OpenAPI (.NET 9+ built in)
builder.Services.AddOpenApi();
app.MapOpenApi();                                       // /openapi/v1.json
// UI: Scalar (app.MapScalarApiReference()) or Swashbuckle/NSwag Swagger UI
```

Versioning strategies: **URL segment** (`/v2/orders`: most visible), query string (`?api-version=2.0`), header (`api-version: 2`), media type (`Accept: application/vnd.shop.v2+json`). Only make breaking changes in a new major version; additive changes are non-breaking.

### How it works

The versioning package reads the version from the URL, query string or header, picks the matching action, and adds `api-supported-versions` (and deprecated versions) to responses so clients can see what is coming. Old and new versions run side by side in the same app until the old one is retired.

OpenAPI is a machine-readable description of every endpoint, parameter, response and schema. From .NET 9, `AddOpenApi()` builds it from your endpoints and types at runtime (or at build time). Tools then generate client SDKs, mock servers and documentation pages such as Scalar or Swagger UI from the same file.

### Common mistakes

- Versioning on every small change. Adding a field or an endpoint is not breaking; only removing or changing existing behaviour needs a new version.
- Shipping v2 without a plan to retire v1, so you maintain both forever. Announce a sunset date and mark it deprecated.
- Leaving the OpenAPI document out of date, for example with actions that return `IActionResult` and no `ProducesResponseType`. Generated clients then expect the wrong types.
- Exposing internal admin endpoints in the public OpenAPI document.

### Real-world example

A logistics company has partners on `/api/v1/shipments`. v2 changes `weight` from pounds to a `{ value, unit }` object. Both versions run together for 12 months; v1 responses carry `api-deprecated-versions: 1.0`, and partners regenerate their client from `/openapi/v2.json` when they are ready to move.

### Try it yourself

1. Add `v1` and `v2` of one endpoint where v2 renames a field, and call both.
2. Add `AddOpenApi()` and Scalar, then generate a C# client with NSwag or Kiota.
3. Mark v1 as deprecated and check the response headers.
