---
title: API design for system design: REST, gRPC, GraphQL and real-time
slug: api-design-for-system-design-rest-grpc-graphql-and-real-time
grade: Intermediate
priority: High
---

In a design interview the API is where requirements become concrete. Writing three or four endpoints with their inputs and outputs forces you to decide what the system actually does, and it shapes the data model that follows.

| Style | How it works | Best for | Watch out |
|---|---|---|---|
| **REST** over HTTP + JSON | Resources and HTTP methods: `GET /orders/42` | Public APIs, web and mobile apps, most CRUD | Several calls to build one screen |
| **gRPC** | Contract in `.proto`, binary Protobuf over HTTP/2, generated clients | Fast internal service-to-service calls, streaming | Not usable from browsers without gRPC-Web |
| **GraphQL** | One endpoint; the client asks for exactly the fields it needs | Many client types with different data needs | N+1 queries on the server, caching is harder, query cost limits needed |
| **WebSockets / SSE** | Long-lived connection; server pushes data | Chat, live dashboards, notifications | Connection state to manage and scale |
| **Webhooks** | Your system calls the client's URL when an event happens | Integrations (payments, shipping) | Retries, signatures, ordering |

**Example: API for a URL shortener**

```text
POST /api/v1/links          { "url": "https://...", "alias": "sale24" }   → 201 { "code": "sale24", "shortUrl": "https://sho.rt/sale24" }
GET  /{code}                                                              → 302 Location: https://...
GET  /api/v1/links/{code}/stats?from=2026-11-01                           → 200 { "clicks": 1204, "byCountry": {...} }
```

### How it works

A good API hides the internals. Clients see resources and operations, not tables, so you can split a service, add a cache or change the database without breaking them. Three properties matter at scale. **Pagination** keeps responses small: cursor-based (`?after=abc123`) stays fast deep into a list, unlike page numbers. **Idempotency** makes retries safe: a client resends a `POST` with the same `Idempotency-Key` and gets the original result instead of a duplicate. **Versioning** lets old and new clients coexist while you change the contract.

### Common mistakes

- Designing endpoints around screens ("getHomePageData") so every UI change needs an API change.
- No pagination on list endpoints. They work in testing and time out once a customer has 200,000 rows.
- Chatty APIs: a mobile screen that needs 12 calls over a slow network. Add an aggregate endpoint or a backend-for-frontend.
- Choosing GraphQL or gRPC because they are popular, without a client or performance need that REST can't meet.

### Real-world example

Many companies use all of these together. The mobile app talks REST to an API gateway, internal services call each other over gRPC, the web dashboard gets live order updates over WebSockets, and partners receive webhooks when an order ships. Each style is used at the edge where it fits.

### Try it yourself

1. Write the API (method, path, request, response, status codes) for a hotel booking system: search rooms, hold a room, pay, cancel.
2. Mark which of your endpoints need an idempotency key and which need pagination.
3. Explain in two sentences why you would or wouldn't use GraphQL for that system.
