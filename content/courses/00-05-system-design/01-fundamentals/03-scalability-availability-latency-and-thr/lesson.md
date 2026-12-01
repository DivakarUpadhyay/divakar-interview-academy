---
title: Scalability, availability, latency and throughput
slug: scalability-availability-latency-and-throughput
grade: Basic
priority: High
---

| Term | Meaning |
|---|---|
| **Scalability** | Handle more load by adding resources |
| Vertical scaling (scale up) | Bigger machine: simple, limited, single point of failure |
| Horizontal scaling (scale out) | More machines: needs stateless services and data partitioning |
| **Availability** | % of time the system works; achieved by redundancy (no single point of failure) |
| **Reliability** | Works correctly (no data loss, correct results) |
| **Latency** | Time for one request (measure p50, p95, p99, not the average) |
| **Throughput** | Requests handled per second |
| **Durability** | Data survives failures (replication, backups) |

Stateless services are the key to horizontal scaling: keep session/state in Redis, a database or the client token, so any instance can serve any request.

**Availability in series and parallel:** two components each 99.9 % in series → 99.8 %; two redundant copies of a 99 % component in parallel → 99.99 %.

### How it works

Scaling means finding the bottleneck and removing it, one at a time. Stateless app servers scale horizontally just by adding copies behind a load balancer. State is harder: a database can scale up (bigger machine), add read replicas for reads, and finally shard for writes. Availability comes from **redundancy**: two of everything, in different failure zones, with automatic failover, so no single failure stops the system.

Latency should be measured as percentiles. If the average is 80 ms but p99 is 2 seconds, one request in a hundred is painfully slow, and a page that makes 20 calls will hit that slow case for most users.

### Common mistakes

- Reporting average latency only. Averages hide the slow tail that users actually complain about.
- Adding servers when the database is the bottleneck. More app servers just send more queries to the same overloaded database.
- Calling something highly available when all copies are in one data centre or depend on one shared component (one Redis, one DNS provider).
- Making every request do everything synchronously. Moving slow work (emails, reports) to background jobs lowers latency and increases throughput.

### Real-world example

A ticket-selling site handled normal days on two servers. On sale days it auto-scaled to forty app servers, but the checkout still failed because every server hit one SQL database. Caching the event pages, putting buyers in a waiting-room queue and moving seat reservations to a fast conditional update fixed the real bottleneck.

### Try it yourself

1. Calculate the availability of a system with a load balancer (99.99%), two app servers in parallel (99.9% each) and one database (99.95%) in series.
2. Find p50, p95 and p99 latency for one endpoint in your project's logs or Application Insights.
3. List every single point of failure in a system you know.
