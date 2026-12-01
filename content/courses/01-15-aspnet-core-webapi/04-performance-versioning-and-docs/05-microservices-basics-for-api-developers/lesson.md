---
title: Microservices basics for API developers
slug: microservices-basics-for-api-developers
grade: Advanced
priority: High
---

- Each service owns its data (database per service), deploys independently, communicates via HTTP/gRPC (sync) or messaging (async: Azure Service Bus, RabbitMQ, Kafka).
- **API Gateway** (Azure API Management, YARP, Ocelot): routing, auth, rate limiting, aggregation; BFF per client type.
- **Service discovery** (Kubernetes DNS, Aspire service discovery), config centralised, observability via OpenTelemetry traces with correlation IDs.
- **Resilience**: timeouts, retries, circuit breakers; idempotency keys for POSTs; Outbox for reliable events; Saga for distributed transactions.
- Start with a **modular monolith** unless you need independent scaling/deployment: microservices add operational cost.

### How it works

Each service is a separate deployable app with its own database, so teams can release on their own schedule and scale only the busy parts. The price is that every call between services can now fail, be slow or arrive twice. Synchronous calls (HTTP, gRPC) are simple but chain failures together. Messaging (Service Bus, RabbitMQ, Kafka) decouples services in time: the order service publishes `OrderPlaced` and the email and stock services react when they are ready.

The **Outbox** pattern solves "I saved the order but crashed before publishing the event": save the event in the same database transaction as the order, and a background worker publishes it afterwards. A **Saga** replaces a distributed transaction with a series of local steps and compensating actions ("payment failed, so release the reserved stock").

### Common mistakes

- Splitting by technical layer (a "database service", a "validation service") instead of by business capability.
- Several services sharing one database, so a schema change breaks everyone and you have a distributed monolith.
- Long chains of synchronous calls: if each of five services is 99.9% available, the chain is only about 99.5%.
- Starting with microservices for a small team and a new product, then spending most of the time on infrastructure.

### Real-world example

An e-commerce company starts as a modular monolith with clear Orders, Catalog and Payments modules. When Black Friday traffic shows that the Catalog needs 10x the servers of everything else, they move just Catalog into its own service behind YARP, with its own database and a cache. The other modules stay in the monolith for now.

### Try it yourself

1. Draw the services for a cinema booking system and mark which calls are synchronous and which are events.
2. Implement an outbox table and a `BackgroundService` that publishes pending rows to a queue (or just logs them).
3. Write down what should happen, step by step, if payment fails after seats are reserved.
