---
title: Requirements and back-of-the-envelope estimation
slug: requirements-and-back-of-the-envelope-estimation
grade: Basic
priority: High
---

**Functional requirements**: features: "users post photos", "followers see a feed", "users like and comment".
**Non-functional requirements**: qualities: availability (99.9 % = ~8.8 h downtime/year; 99.99 % = ~53 min), latency (p99 < 200 ms), throughput, durability, consistency, security, cost.

**Useful numbers:**

| Fact | Value |
|---|---|
| Seconds per day | ~86,400 ≈ 10⁵ |
| 1 million requests/day | ≈ 12 requests/second average |
| Peak factor | 2–10× average |
| 1 KB × 1 million | 1 GB |
| Memory read / SSD read / same-DC round trip / cross-continent | 100 ns / 100 µs / 0.5 ms / 150 ms |

**Example: photo sharing app:** 50M daily active users, each views 20 photos and uploads 0.1 per day.

- Reads: 50M × 20 / 86,400 ≈ **11,600 requests/s** (peak ~50k/s) → heavy read caching + CDN.
- Writes: 50M × 0.1 / 86,400 ≈ **58 uploads/s**.
- Storage: 5M photos/day × 500 KB ≈ **2.5 TB/day** → ~900 TB/year → object storage, not a database.
- Read:write ≈ 200:1 → optimise for reads.

### How it works

Requirements decide the design, so the first five minutes matter most. Functional requirements say *what* the system does; non-functional requirements say *how well* it must do it, and they drive almost every technical choice. "Users can post photos" is easy; "for 50 million users, with the feed loading in under 200 ms, 99.95% of the time" is what forces caches, CDNs and replicas.

Estimation is not about exact numbers. Being within a factor of ten tells you which world you are in: 10 requests a second fits one server and one database; 50,000 needs caching, many servers and probably several databases. Always separate **reads** from **writes** and **average** from **peak**, because they lead to different decisions.

### Common mistakes

- Jumping to Kafka and microservices before asking how many users there are.
- Ignoring peak traffic. A shop with 100 orders a minute on average may get 5,000 a minute when a sale starts.
- Forgetting growth: storage that is fine today may need 10 times more in three years.
- Spending ten minutes on arithmetic. Round aggressively (a day ≈ 100,000 seconds) and move on.

### Real-world example

A team planned a reporting system for "all events from our IoT devices". Estimating first showed 20,000 devices × 1 event per second ≈ 20,000 writes per second and about 1.7 billion rows a day. That ruled out a single SQL table straight away and led them to an event stream plus a time-series store, before any code was written.

### Try it yourself

1. Estimate requests per second, storage per year and read:write ratio for a food delivery app with 2 million daily users.
2. Write three functional and three non-functional requirements for a video streaming service.
3. Work out how much downtime per month 99.9% and 99.99% availability allow.
