---
title: CAP theorem, consistency models and PACELC
slug: cap-theorem-consistency-models-and-pacelc
grade: Intermediate
priority: High
---

**CAP:** in a distributed data store, when a network partition happens you must choose between Consistency (every read sees the latest write) and Availability (every request gets a response). Partitions are unavoidable, so the real choice is CP vs AP during failures.

| Choice | Behaviour during partition | Examples |
|---|---|---|
| CP | Refuse/timeout some requests to stay consistent | Banking ledgers, SQL with synchronous replication, ZooKeeper, etcd |
| AP | Answer with possibly stale data, reconcile later | Social feeds, shopping carts, DNS, Cassandra, DynamoDB (default) |

**PACELC:** if Partition → choose A or C; Else (normal operation) → choose Latency or Consistency. Synchronous replication = more consistency, more latency.

**Consistency models:** strong (linearizable) → read-your-writes → monotonic reads → causal → eventual (replicas converge eventually). Choose per feature: payment balance strong; like counts eventual.

**ACID vs BASE:** ACID (Atomicity, Consistency, Isolation, Durability), relational transactions. BASE (Basically Available, Soft state, Eventually consistent): many NoSQL systems.

### How it works

When the network between two replicas breaks, a replica that gets a write has two options: accept it (stay **available**, but the other replica now has old data) or refuse it until the link is back (stay **consistent**, but some users get errors). CAP just names that choice. PACELC adds the everyday case: even with no failure, waiting for every replica to confirm a write (consistency) is slower than confirming after one (latency).

Most real systems mix models per feature, not per database. The same app can use strong consistency for the account balance and eventual consistency for the "people also viewed" list.

### Common mistakes

- Saying "we pick CA". In a distributed system partitions happen, so the choice is only what to do when they do.
- Treating eventual consistency as "sometimes wrong". It means "briefly stale, then correct", and the app must be designed for it (for example, show the user their own new post even before it reaches every replica).
- Reading from a replica right after a write and showing old data to the person who made the change. Route that user's reads to the primary for a few seconds (read-your-writes).
- Using strong consistency for everything, then wondering why global latency is high.

### Real-world example

A shopping cart is often AP: if two data centres briefly disagree, the cart merges both versions and the customer may see an item they removed reappear, which they can remove again. The payment for that cart is CP: if the payment service can't confirm the charge with the ledger, it refuses and asks the customer to try again, because charging twice is far worse than a short error.

### Try it yourself

1. For a banking app, a social network and a ride-hailing app, mark each main feature as needing strong or eventual consistency.
2. Explain read-your-writes with an example from a social app.
3. Describe what a user would see in an AP and in a CP chat system during a network split.
