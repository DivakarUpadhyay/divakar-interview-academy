---
title: Unique IDs, consensus, leader election and distributed locks
slug: unique-ids-consensus-leader-election-and-distributed-locks
grade: Advanced
priority: High
---

Once a system runs on many machines, simple things get hard: giving every new row a unique id without a central counter, agreeing which node is in charge, and making sure only one worker runs a job at a time.

**Unique ID options**

| Option | Size | Sortable by time | Notes |
|---|---|---|---|
| Database `IDENTITY` / sequence | 4–8 bytes | Yes | Simple; one database is the bottleneck and ids reveal volume |
| UUID v4 (random) | 16 bytes | No | Generated anywhere; random inserts fragment B-tree indexes |
| UUID v7 / ULID | 16 bytes | Yes | Time prefix + random part; index-friendly and generated anywhere |
| **Snowflake-style** | 8 bytes | Yes | 41 bits milliseconds + 10 bits machine id + 12 bits sequence = up to 4,096 ids per ms per machine |

**Consensus** lets a group of nodes agree on a value (who the leader is, the order of writes) even if some nodes fail. Raft and Paxos are the common algorithms; etcd, ZooKeeper and Consul implement them so you don't have to. They need a **majority**: 3 nodes survive 1 failure, 5 nodes survive 2.

**Distributed lock with Redis (simplified)**

```text
SET lock:invoice-run <random-token> NX PX 30000   → OK = you hold the lock for 30 s
... do the work, finish before the lock expires ...
Release only if the value is still your token (Lua script compares then deletes)
```

### How it works

Leader election is consensus applied to one question: "who is in charge right now?". Nodes vote, a candidate that gets a majority becomes leader for a numbered **term**, and if it stops sending heartbeats the others elect a new one. Because a majority is required, two halves of a split network can't both elect a leader. Kubernetes, Kafka and SQL Server availability groups all rely on this idea to pick one primary.

A lock in a distributed system is really a **lease**: it expires, because the holder might crash and never release it. That means a slow holder can lose the lock while it still thinks it has it. Safe designs pass a **fencing token** (an increasing number) with every write, so the storage can reject writes from an old lock holder.

### Common mistakes

- Using timestamps as unique ids. Two requests in the same millisecond, or a clock that jumps backwards, produce duplicates.
- Running consensus with 2 or 4 nodes. 2 nodes can't survive any failure with a majority, and 4 survive no more failures than 3.
- Trusting a Redis lock for correctness-critical work (money, inventory) without fencing tokens or a database constraint behind it.
- Building your own consensus algorithm. Use etcd, ZooKeeper, Consul, or your database's built-in features.

### Real-world example

A scheduler runs on 3 instances for availability, but the "send monthly invoices" job must run once. Each instance tries to take a lease row in SQL (`UPDATE Leases SET Owner = @me, ExpiresAt = ... WHERE Name = 'invoices' AND ExpiresAt < SYSUTCDATETIME()`). The one whose update affects a row runs the job and renews the lease every 10 seconds; if it crashes, another instance takes over within 30 seconds. Invoice rows also have a unique constraint on `(CustomerId, Month)`, so even a double run can't bill anyone twice.

### Try it yourself

1. Write a Snowflake-style id generator in C# and check that 1 million ids are unique and increasing.
2. Implement the SQL lease above and run two copies of a console app to see only one take the lease.
3. Explain, with a timeline, how a slow worker can still write after its lock expired, and how a fencing token stops it.
