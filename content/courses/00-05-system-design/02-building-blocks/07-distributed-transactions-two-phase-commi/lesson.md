---
title: Distributed transactions: two-phase commit, Saga and the Outbox pattern
slug: distributed-transactions-two-phase-commit-saga-and-the-outbox-pattern
grade: Advanced
priority: High
---

Inside one database a transaction makes several changes all-or-nothing. Once an operation spans several services, each with its own database, there is no single transaction any more. "Charge the card, reserve the stock, create the shipment" can fail halfway, and the system must still end up in a correct state.

| Approach | How | Strength | Weakness |
|---|---|---|---|
| **Two-phase commit (2PC)** | A coordinator asks every participant to *prepare*; if all say yes, it tells them to *commit* | Real atomicity across databases | Slow, holds locks while waiting, blocks if the coordinator fails; most cloud services and message brokers don't support it |
| **Saga (orchestration)** | A central workflow calls each step and, on failure, runs compensating steps in reverse | Clear flow in one place, easy to monitor | The orchestrator is one more service to build |
| **Saga (choreography)** | Each service listens for events and publishes the next one | No central coordinator, loose coupling | The flow is spread across services and hard to follow |
| **Outbox pattern** | Save the business change *and* the event in the same local transaction; a worker publishes the event afterwards | Never "saved but forgot to publish" | Consumers may see the event twice, so they must be idempotent |

```text
Order service (one SQL transaction):
  INSERT INTO Orders (...)                    ┐ commit together
  INSERT INTO Outbox (Type='OrderPlaced', ...) ┘
Outbox worker: read unpublished rows → publish to Service Bus → mark as sent
Payment service: OrderPlaced → charge card → publish PaymentSucceeded / PaymentFailed
Inventory service: PaymentFailed → release reserved stock (compensation)
```

### How it works

A Saga accepts that the system is briefly inconsistent (an order can be "pending" while payment runs) and makes every step either succeed or be undone by a **compensating action**: refund the payment, release the stock, cancel the shipment. Compensations are business operations, not database rollbacks, so a refund appears in the customer's statement. The Outbox pattern makes each step reliable: the event is stored in the same transaction as the data, so a crash can delay the event but never lose it.

### Common mistakes

- Publishing to the message broker *after* committing the database transaction, without an outbox. A crash between the two leaves an order that no other service ever hears about.
- Forgetting that messages are delivered **at least once**. A consumer that charges a card on every `OrderPlaced` message will charge twice when a message is redelivered. Store processed message ids.
- Steps that can't be compensated (an email already sent, goods already shipped). Put them last, after everything that can fail.
- Using 2PC across microservices because it feels familiar; it ties all services' availability together.

### Real-world example

A travel site books a flight, a hotel and a car. The booking orchestrator (for example Azure Durable Functions or a workflow engine such as Temporal) calls each provider in turn. When the car rental fails, it cancels the hotel and the flight, then tells the customer "the car wasn't available, nothing was charged". Every step and compensation is logged, so support can see exactly what happened.

### Try it yourself

1. Write the steps and compensating actions for "place order → charge card → reserve stock → book courier".
2. Design an `Outbox` table (columns, indexes) and the worker loop that publishes and marks rows.
3. Describe how a consumer detects and ignores a message it has already processed.
