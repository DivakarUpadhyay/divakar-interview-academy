---
title: REST principles and resource design
slug: rest-principles-and-resource-design
grade: Basic
priority: High
---

| Action | Method | URI | Success status |
|---|---|---|---|
| List | GET | `/api/orders?status=open&page=2` | 200 |
| Get one | GET | `/api/orders/42` | 200 / 404 |
| Create | POST | `/api/orders` | **201** + `Location` header |
| Replace | PUT | `/api/orders/42` | 200 / 204 |
| Partial update | PATCH | `/api/orders/42` | 200 / 204 |
| Delete | DELETE | `/api/orders/42` | 204 |
| Sub-resource | GET | `/api/customers/7/orders` | 200 |

Guidelines: nouns not verbs (`/orders`, not `/getOrders`), plural collections, hierarchy for relationships, query string for filtering/sorting/paging, consistent casing (kebab-case paths, camelCase JSON), version the API, use standard status codes.

**Idempotent** methods give the same result if repeated: GET, PUT, DELETE, HEAD, OPTIONS. Safe methods don't change state: GET, HEAD, OPTIONS. POST is neither; PATCH is not guaranteed idempotent.

### How it works

REST treats your system as a set of **resources** (orders, customers, invoices), each with its own URL. The HTTP method says what you want to do with it, so the URL never needs a verb. The client and server share nothing except the request: every call carries everything the server needs (the token, the filters, the body), which is what "stateless" means. That is why a REST API can sit behind a load balancer and any server can answer any request.

Idempotency matters for retries. If a `PUT` or `DELETE` times out, the client can safely send it again because the second call leaves the same final state. A repeated `POST` can create a second order, so payment and order APIs usually accept an **idempotency key** header and return the first result for a repeated key.

### Common mistakes

- Verbs in URLs: `/api/createOrder`, `/api/orders/delete/42`. Use the method instead.
- Returning `200` with `{ "success": false }` for errors. Clients, proxies and monitoring tools all read the status code first.
- Deep nesting such as `/customers/7/orders/42/lines/3/products`. Two levels is usually enough; after that, give the resource its own top-level URL.
- Changing the meaning of a field in place. Add a new field or a new version instead, because existing clients will break silently.

### Real-world example

An online shop's "place order" screen sends `POST /api/orders` with an `Idempotency-Key: 5f1c...` header. The API returns `201 Created` and `Location: /api/orders/1001`. The phone loses signal and the app retries; the API sees the same key and returns the same `201` with order 1001 instead of charging the customer twice.

### Try it yourself

1. Design URLs and methods for a library system: books, members, loans and "return a book".
2. Decide which of your endpoints are idempotent, and which one needs an idempotency key.
3. Write the status code each endpoint returns on success and on the most common failure.
