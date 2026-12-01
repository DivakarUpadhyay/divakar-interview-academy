## [Beginner|High] What is REST? What are its constraints?

REST is an architectural style for networked APIs (Roy Fielding, 2000). Constraints: client–server separation, **statelessness** (each request carries everything needed, e.g. a token), cacheability, a uniform interface (resources identified by URIs, standard methods, self-descriptive messages, optionally hypermedia), a layered system, and optional code-on-demand. In practice: resource-oriented URLs, HTTP verbs, status codes, and JSON representations.

## [Beginner|High] What is the difference between PUT, POST and PATCH?

**POST** creates a resource (server assigns the ID) or triggers a process; not idempotent; returns 201 + Location. PUT replaces the whole resource at a known URI; idempotent (sending it twice gives the same state). PATCH partially updates (JSON Patch or JSON Merge Patch); not necessarily idempotent. Missing fields in PUT usually mean "set to default/null", in PATCH they mean "leave unchanged".

## [Beginner|High] What is the difference between 401 and 403?

**401 Unauthorized** really means *unauthenticated*: no valid credentials, so the client should log in or refresh its token (the response includes `WWW-Authenticate`). 403 Forbidden means the identity is known but lacks permission, and re-authenticating won't help. In ASP.NET Core, `Challenge()` produces 401 and `Forbid()` produces 403.

## [Beginner|High] What does the `[ApiController]` attribute do?

It enables API conventions: attribute routing is required, invalid `ModelState` automatically returns **400 with ValidationProblemDetails** (no `if (!ModelState.IsValid)` needed), binding sources are inferred (`[FromBody]` for complex types, route/query for simple ones, `IFormFile` from the form), and error status codes get ProblemDetails bodies. Apply it to the class or the whole assembly.

## [Beginner|High] What is middleware? How do you write custom middleware?

Middleware are components in the request pipeline. Each receives `HttpContext`, can do work, call `next` to pass the request on, and do more work on the way back, or short-circuit. Write a class with a constructor taking `RequestDelegate next` and an `InvokeAsync(HttpContext)` method, then register it with `app.UseMiddleware<T>()`; or use inline `app.Use(async (ctx, next) => ...)`. `Run` is terminal; `Map` branches. Order defines behaviour.

## [Beginner|High] What is the difference between `IActionResult` and `ActionResult<T>`?

`IActionResult` can return any result but carries no type information. `ActionResult<T>` (2.1+) lets you return either a `T` (implicitly wrapped in a 200 OK) or any `ActionResult` (`NotFound()`), and lets OpenAPI tools infer the response type. Minimal APIs use `TypedResults` and `Results<Ok<T>, NotFound>` for the same purpose.

## [Intermediate|High] Controllers vs Minimal APIs: which do you choose?

Both are fully supported and equally fast. Controllers suit large APIs with many endpoints, teams familiar with MVC, and heavy use of MVC filters and conventions. Minimal APIs suit microservices and small services; they have less ceremony, route groups, endpoint filters, typed results and **Native AOT** support (controllers aren't AOT-compatible). They can coexist in one app. Organise Minimal APIs with extension methods per feature (`app.MapOrders()`).

## [Intermediate|High] How does JWT authentication work in ASP.NET Core?

The client authenticates with an identity provider (Microsoft Entra ID, Auth0, Duende IdentityServer, or your own login endpoint) and receives a signed JWT access token. It sends `Authorization: Bearer <token>` on each request. The JwtBearer handler validates the signature (via the authority's published keys or a configured key), issuer, audience and expiry, then builds `HttpContext.User` from the claims. `[Authorize]` with roles, scopes or policies decides access. Tokens are stateless, so revocation needs short expiry plus refresh tokens or a deny list.

## [Intermediate|High] What is CORS and why do you get CORS errors?

Browsers enforce the same-origin policy: a page from `https://app.com` can't read responses from `https://api.com` unless the API sends `Access-Control-Allow-Origin` (and related headers). For non-simple requests, the browser first sends a preflight `OPTIONS`. CORS errors mean the server didn't allow that origin, method or header, or `UseCors` is misplaced in the pipeline. Fix server-side with a named policy listing the exact origins. CORS doesn't protect the API from non-browser clients.

## [Intermediate|High] Why should you use IHttpClientFactory?

Creating and disposing `HttpClient` per request leaves sockets in TIME_WAIT and can exhaust ports. A single long-lived static instance doesn't respect DNS changes. `IHttpClientFactory` manages pooled handlers with a rotation lifetime, supports named and typed clients, central configuration, and delegating handlers for logging, auth headers and resilience (`AddStandardResilienceHandler`).

## [Intermediate|High] How do you handle exceptions globally in a Web API?

Use `UseExceptionHandler()` with `IExceptionHandler` implementations (.NET 8+) and `AddProblemDetails()` to return RFC 9457 ProblemDetails JSON. Map known exception types to statuses (NotFound → 404, Validation → 400, Conflict → 409), log unexpected ones as errors with a trace ID, and never return stack traces in production. For expected failures, consider the Result pattern instead of exceptions.

## [Intermediate|High] How do you version an API?

Use the `Asp.Versioning` packages. Strategies: URL segment (`/api/v2/orders`, most common and cache-friendly), query string (`?api-version=2.0`), header (`api-version`), or media type. Keep old versions running for a deprecation period, report supported/deprecated versions in headers, document each version in OpenAPI, and introduce a new major version only for breaking changes (removing or renaming fields, changing types or semantics).

## [Intermediate|Medium] What is content negotiation?

The client states the formats it accepts (`Accept: application/json` or `application/xml`), and the server picks an output formatter that matches. If none matches, it uses the default (JSON) or returns 406 if `ReturnHttpNotAcceptable = true`. Input format is determined by `Content-Type`; an unsupported one gives 415. XML support is added with `AddXmlSerializerFormatters()`.

## [Intermediate|Medium] How do you implement pagination? Offset vs keyset?

Offset: `Skip((page-1)*size).Take(size)` plus a total count. It's simple and allows jumping to any page, but it gets slow for deep pages (the DB still scans skipped rows) and is unstable when data changes. Keyset/cursor: `WHERE (CreatedAt, Id) < (@lastCreatedAt, @lastId) ORDER BY CreatedAt DESC, Id DESC` with `Take(size)` and a `nextCursor` in the response. It's fast and stable, suited to infinite scroll and large tables. Always cap the page size.

## [Intermediate|Medium] What are the rate-limiting algorithms in ASP.NET Core?

Built-in since .NET 7 (`AddRateLimiter`): **Fixed window** (N requests per window; bursty at window edges), Sliding window (window split into segments; smoother), Token bucket (tokens refill at a rate; allows bursts up to bucket size), Concurrency (max simultaneous requests). Partition by user, API key or IP; return 429 with `Retry-After`. For multiple instances, apply limits at the gateway (APIM, Front Door) or use a distributed store.

## [Advanced|High] How do you make a POST endpoint idempotent (e.g. payments)?

Require an `Idempotency-Key` header (a client-generated UUID). On the first request, store the key with request hash, status and response in a table (unique constraint on key + client). Concurrent duplicates hit the constraint and wait or get 409. Later repeats return the stored response instead of re-executing. Expire keys after a period. Combine this with DB unique constraints on business identifiers. Stripe's API popularised the pattern.

## [Advanced|High] How would you secure a public Web API end to end?

HTTPS only with HSTS; OAuth 2.0/OIDC with short-lived JWTs (Authorization Code + PKCE for user clients, client credentials for services); scope/role/policy authorisation plus resource ownership checks (IDOR); input validation and request size limits; parameterised data access; rate limiting and an API gateway/WAF (APIM, Front Door); strict CORS; secrets in Key Vault with managed identities; security headers; dependency scanning; logging and alerting on auth failures; no sensitive data in URLs or logs; and regular penetration tests or OWASP ZAP scans.

## [Advanced|Medium] gRPC vs REST: when do you use gRPC?

gRPC uses HTTP/2 with Protobuf binary serialisation, has contract-first `.proto` definitions with generated strongly typed clients, supports bidirectional streaming, and has lower latency and smaller payloads. Use it for internal microservice-to-microservice communication, streaming or polyglot environments. Use REST/JSON for public APIs and browser clients (gRPC needs gRPC-Web in browsers), and where human readability and HTTP caching matter.

## [Advanced|Medium] How do you test a Web API?

Unit tests for services and handlers with mocked dependencies. **Integration tests** with `WebApplicationFactory<Program>`: spin up the real pipeline in memory, replace infrastructure with Testcontainers SQL Server or a test DB, call endpoints with `HttpClient`, and assert status codes and JSON. Add auth tests (fake JWT or a test auth handler), contract tests (OpenAPI diff, Pact), and load tests (k6, Azure Load Testing) before release.

## [Scenario|High] Your API returns 200 OK with `{ "success": false, "error": "Not found" }` for everything. How would you improve it?

Use proper HTTP semantics. Return 404 for not found, 400/422 with ValidationProblemDetails for invalid input, 409 for conflicts, 401/403 for auth, 201 + Location for creates, 204 for deletes, and 500 ProblemDetails with a traceId for unexpected errors. Clients, proxies, caches and monitoring tools rely on status codes; with 200 for everything, error-rate dashboards and retries break. Roll it out in a new API version so existing clients keep working.

## [Scenario|High] An endpoint that lists orders is slow (3 s) for a customer with 50,000 orders. What do you do?

Profile first (Application Insights, EF logging). Typical fixes: add pagination (keyset for deep lists), project only needed columns with `Select` into DTOs, use `AsNoTracking`, add a covering index on `(CustomerId, CreatedAt DESC) INCLUDE (Total, Status)`, avoid N+1 by not lazy loading, return totals separately or approximately, and cache hot results with HybridCache. If the client needs everything for export, make it an async job (202 Accepted + status URL) that streams a file.

## [Scenario|High] A downstream payment API is slow and occasionally down, and your API threads pile up. How do you protect your service?

Add **timeouts** (per attempt and total), retries with exponential backoff and jitter only for idempotent calls (or with idempotency keys), a circuit breaker to fail fast while it's down, and a bulkhead/concurrency limit so payment calls can't consume all resources. `AddStandardResilienceHandler()` covers most of this. For non-interactive flows, put requests on a queue (Service Bus) and process them asynchronously with status callbacks or webhooks. Return a clear 503/202 to clients and alert on circuit-open events.

## [Scenario|Medium] Mobile clients on an old app version break when you rename a JSON field. How do you avoid this in future?

Treat the API as a contract. Make only **additive** changes in the current version (new optional fields; never rename or remove). Introduce a new version (`/v2`) for breaking changes, and keep v1 alive with a published deprecation timeline (`Deprecation`/`Sunset` headers). Add OpenAPI diff checks in CI to catch breaking changes, and use consumer-driven contract tests. Clients should ignore unknown fields (tolerant reader).

## [Scenario|Medium] After scaling the API to 3 instances, users randomly get logged out and in-memory cache data differs. Why?

The state was per instance: in-memory session or cache, and maybe Data Protection keys (used for cookies and antiforgery) generated per instance. Fix: keep the API stateless (JWT), store session/cache in **Redis** (`IDistributedCache`/HybridCache L2), and persist Data Protection keys to a shared store (Azure Blob + Key Vault, Redis or a DB) with the same application name. Avoid sticky sessions as a crutch.

## [Beginner|Medium] What is Swagger/OpenAPI and how do you add it to an ASP.NET Core API?

OpenAPI is a standard, machine-readable description of an HTTP API (endpoints, parameters, schemas, auth); Swagger is the original name and the tooling around it (Swagger UI to explore and try endpoints). In .NET 9+ use the built-in `builder.Services.AddOpenApi()` + `app.MapOpenApi()` (serves `/openapi/v1.json`) and add a UI such as Scalar or Swagger UI; earlier versions use Swashbuckle (`AddSwaggerGen`, `UseSwagger`, `UseSwaggerUI`) or NSwag. The document also lets you generate typed clients for Angular/React and test tools.
