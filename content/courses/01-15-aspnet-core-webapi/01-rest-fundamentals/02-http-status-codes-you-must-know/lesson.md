---
title: HTTP status codes you must know
slug: http-status-codes-you-must-know
grade: Basic
priority: High
---

| Code | Meaning | When |
|---|---|---|
| 200 OK | Success with body | GET, PUT returning the resource |
| 201 Created | Resource created | POST; include `Location` |
| 202 Accepted | Queued for async processing | Long-running jobs |
| 204 No Content | Success, no body | DELETE, PUT |
| 301/308 | Moved permanently | URL changes |
| 304 Not Modified | Cached copy still valid | ETag / If-None-Match |
| 400 Bad Request | Invalid input | Validation errors |
| 401 Unauthorized | Not authenticated | Missing/invalid token |
| 403 Forbidden | Authenticated but not allowed | Role/policy fails |
| 404 Not Found | Resource doesn't exist | |
| 405 Method Not Allowed | Wrong verb | |
| 409 Conflict | State conflict | Duplicate, concurrency |
| 412 Precondition Failed | If-Match ETag mismatch | Optimistic concurrency |
| 415 Unsupported Media Type | Wrong Content-Type | |
| 422 Unprocessable Content | Semantically invalid | Business rule violations (some APIs) |
| 429 Too Many Requests | Rate limited | + `Retry-After` |
| 500 Internal Server Error | Unhandled server error | |
| 502/503/504 | Gateway / unavailable / timeout | Downstream failures |

### How it works

The first digit tells the client what kind of result it got: **2xx** success, **3xx** go somewhere else, **4xx** the client must change the request, **5xx** the server failed and the same request might work later. Retry logic, browsers, CDNs and dashboards all rely on that split. A client should retry a `503` or `504` with backoff, but retrying a `400` will fail the same way every time.

### Common mistakes

- Mixing up **401** and **403**. 401 means "I don't know who you are" (no token, expired token). 403 means "I know who you are, and you can't do this".
- Returning **500** for bad input. That pages the on-call engineer for a typo in the client. Validation problems are 400 (or 422 if your API uses it for business rules).
- Returning **404** for an empty list. `GET /api/orders?status=open` with no matches is `200` with `[]`.
- Hiding every error behind 200. Monitoring then shows a healthy API while users see failures.

### Real-world example

A mobile app calls `GET /api/orders/42` and gets `401`: it silently refreshes the access token and tries once more. On `403` it shows "You don't have access to this order". On `404` it shows "Order not found". On `503` it waits 2, then 4 seconds and retries. One status code, four different behaviours, and none of them needs to parse an error message.

### Try it yourself

1. List the status codes your current project returns and find one endpoint that returns the wrong one.
2. Pick the right code for: duplicate email on sign-up, an expired token, a request body over 10 MB, and a payment provider that is down.
