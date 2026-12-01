---
title: Case study: e-commerce checkout and inventory
slug: case-study-e-commerce-checkout-and-inventory
grade: Advanced
priority: High
---

**Requirements:** browse catalog, cart, checkout, payment, inventory must not oversell, order history; flash sales with traffic spikes.

```text
CDN (images, SPA) → API gateway → Catalog svc (read replicas + cache + search index)
                               → Cart svc (Redis)
                               → Order svc (SQL) ─ outbox ─▶ Service Bus ─▶ Payment svc / Inventory svc / Email svc
```

Key decisions:

- **Inventory consistency:** reserve stock in a transaction with a conditional update (`UPDATE Stock SET Qty = Qty - @n WHERE ProductId = @id AND Qty >= @n`); release reservations that aren't paid within N minutes.
- **Payment idempotency:** idempotency key per checkout attempt; payment provider webhooks update order status.
- **Saga:** order created (pending) → payment → inventory confirm → order confirmed; compensate (refund/release) on failure.
- **Flash sales:** queue-based admission (virtual waiting room), pre-warmed caches, rate limiting, autoscaling.
- **Read scaling:** catalog is read-heavy → cache + read replicas + CDN.

### How it works

Checkout combines a few places that need strict correctness (stock, payment, the order itself) with many that only need to be fast and roughly right (catalogue, recommendations, reviews). Overselling is prevented by making the database do the check and the update in one atomic statement: the conditional `UPDATE ... WHERE Qty >= @n` either succeeds or affects zero rows, even with thousands of buyers at the same moment. Everything after the order is created runs as a Saga driven by events, so a slow email service never blocks the next customer.

### Common mistakes

- Reading the stock, checking it in code, then writing it back. Two buyers read "1 left" at the same time and both buy it.
- Charging the card before reserving stock, then having to refund when the item is gone. Reserve first, charge second, confirm last.
- No idempotency on "Place order", so a double-click or a mobile retry creates two orders and two charges.
- Letting a flash sale hit the main catalogue database directly. Cache product pages and put buyers through a queue.

### Real-world example

During a limited sneaker drop, a shop puts all visitors into a virtual waiting room that lets in a few hundred people a minute. Product pages are fully cached, stock is reserved with a conditional update, and unpaid reservations are released after 10 minutes by a scheduled job. The sale sells out in minutes, with no overselling and no site outage.

### Try it yourself

1. Write the conditional stock update in SQL and test it with 50 concurrent requests for 10 items.
2. Draw the Saga for order → payment → stock confirm → shipping, including each compensation.
3. Add an idempotency key to a "place order" endpoint and test it by sending the same request twice.
