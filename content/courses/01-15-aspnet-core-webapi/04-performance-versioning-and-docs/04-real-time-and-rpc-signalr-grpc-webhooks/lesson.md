---
title: Real-time and RPC: SignalR, gRPC, webhooks
slug: real-time-and-rpc-signalr-grpc-webhooks
grade: Advanced
priority: Medium
---

- **SignalR**: server push to clients over WebSockets (fallback: Server-Sent Events, long polling). Hubs, groups, Azure SignalR Service for scale-out. Use for chat, dashboards, notifications.
- **gRPC**: contract-first (`.proto`), HTTP/2, binary Protobuf, streaming (server, client, bidirectional), generated clients. Great for internal service-to-service calls; browsers need gRPC-Web.
- **Webhooks**: your API calls the client's URL when events happen; sign payloads (HMAC), retry with backoff, idempotency.
- **Server-Sent Events**: one-way server → browser streaming over HTTP (.NET 10 adds `TypedResults.ServerSentEvents`).

### How it works

**SignalR** keeps a connection open per client and lets the server call methods on clients (`Clients.Group("orders").SendAsync(...)`). With more than one server, a message sent on server A must reach clients connected to server B, so you need a backplane (Redis) or Azure SignalR Service, and sticky sessions unless clients use WebSockets only.

**gRPC** generates client and server code from a `.proto` file. Messages are small binary Protobuf over HTTP/2, so calls are fast and strongly typed, and both sides break at compile time if the contract changes badly.

**Webhooks** turn polling around: instead of a client asking "anything new?" every minute, you send an HTTP POST to the client's URL when something happens.

### Common mistakes

- Using SignalR to push large data. Push a small "order 42 changed" message and let the client fetch details with a normal GET.
- Exposing gRPC directly to browsers. Browsers can't speak native gRPC; use gRPC-Web or a REST endpoint.
- Webhook receivers that do slow work before answering. Return `200` fast, put the event on a queue and process it in the background.
- Not verifying webhook signatures, so anyone can post fake "payment succeeded" events. Compare HMACs with `CryptographicOperations.FixedTimeEquals`.

### Real-world example

A food delivery app uses all three. Internal services (orders, kitchen, drivers) talk gRPC. The customer app gets live "your driver is 3 minutes away" updates through SignalR. The payment provider calls a webhook when a card payment succeeds, and the API verifies the signature before marking the order as paid.

### Try it yourself

1. Build a SignalR hub that broadcasts a message to a group and a small HTML page that listens.
2. Write a webhook receiver that verifies an `X-Signature` HMAC-SHA256 header.
3. Define a `.proto` with one unary and one server-streaming method and call it from a console client.
