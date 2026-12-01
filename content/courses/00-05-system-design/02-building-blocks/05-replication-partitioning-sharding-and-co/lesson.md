---
title: Replication, partitioning, sharding and consistent hashing
slug: replication-partitioning-sharding-and-consistent-hashing
grade: Advanced
priority: High
---

**Replication**: copies of data on several nodes:

| Type | How | Trade-off |
|---|---|---|
| Leader–follower (primary–replica) | Writes to primary; replicas copy changes; reads can go to replicas | Replication lag → stale reads; failover needed |
| Multi-leader | Several nodes accept writes (multi-region) | Write conflicts to resolve |
| Leaderless (quorum) | Write to W nodes, read from R nodes, W + R > N for consistency | Tunable, complex |

Synchronous replication = no data loss on failover but slower writes; asynchronous = faster but may lose the last seconds. SQL Server: Always On availability groups; Azure SQL: geo-replication and read replicas.

**Partitioning / sharding**: split data across nodes so each holds a part:

| Method | How | Watch out |
|---|---|---|
| Range | By key range (A–M, N–Z; dates) | Hot ranges (all new orders go to the latest partition) |
| Hash | `hash(key) % N` | Resharding moves almost everything when N changes |
| **Consistent hashing** | Nodes and keys on a hash ring; key goes to the next node clockwise; virtual nodes balance load | Adding a node moves only ~1/N of keys: used by Dynamo, Cassandra, distributed caches |
| Directory/lookup | A service maps key → shard | Extra lookup, flexible |

Choose a shard key that spreads load evenly and keeps related data together (e.g. `CustomerId` for orders). Cross-shard queries and transactions become expensive: design around the main access pattern.

### How it works

Replication and sharding solve different problems. **Replication** copies the same data to several nodes: it gives availability (another copy takes over) and read capacity (reads spread across replicas), but every write still goes to every copy. **Sharding** splits the data so each node holds a different part: it is the way to scale **writes** and storage beyond one machine.

With plain `hash(key) % N`, changing N from 4 to 5 moves about 80% of keys to a new node. Consistent hashing places nodes and keys on a ring, so adding a node only moves the keys between it and its neighbour, about 1/N of the data. Virtual nodes (each server appears many times on the ring) keep the load even.

### Common mistakes

- Sharding by a key that concentrates traffic, like date (all writes go to today's shard) or country (one country has most users).
- Sharding too early. It makes every cross-shard query, join and transaction harder; read replicas and caching often go a long way first.
- Reading from replicas for data the user just changed, and showing stale results.
- No plan for **resharding**: moving data between shards while the system runs is a project, so choose a scheme that supports it.

### Real-world example

A multi-tenant SaaS product shards by `TenantId`: each tenant's data lives in one shard, so almost all queries stay inside one database and need no cross-shard joins. A small directory table maps tenants to shards. When one huge customer outgrows a shared shard, it is moved to its own database by updating its directory row after copying its data.

### Try it yourself

1. Implement a consistent hash ring with virtual nodes in C# and measure how many keys move when you add a fifth node.
2. Choose a shard key for: chat messages, e-commerce orders, IoT readings. Explain the hot-spot risk of each.
3. Draw what happens to reads and writes when the primary of a leader-follower pair fails.
