---
title: How a web request travels: DNS, load balancer, servers and database
slug: how-a-web-request-travels-dns-load-balancer-servers-and-database
grade: Basic
priority: High
---

Every system design diagram is a more detailed version of one path: a user's device sends a request, something finds the right server, the server does some work with data, and a response comes back. Learn this path first and every later topic (caching, sharding, queues) is just "what we add to this path, and why".

```text
Browser / app
  │ 1. DNS: "shop.example.com" → 20.50.10.7
  ▼
CDN edge (static files, images)            ← answers directly if it has a copy
  │ 2. HTTPS request
  ▼
Load balancer                              ← picks a healthy server
  │
  ▼
App servers (stateless, 2..N copies)       ← business logic
  │            │
  ▼            ▼
Cache (Redis)  Database (SQL)              ← data
```

| Step | What happens | Typical time |
|---|---|---|
| DNS lookup | The name is turned into an IP address; answers are cached for the record's TTL | 0 ms (cached) to ~50 ms |
| TCP + TLS handshake | A secure connection is set up; reused afterwards (keep-alive) | 1–3 network round trips |
| Load balancer | Chooses a server that passes health checks | < 1 ms |
| App server | Validates input, runs logic, calls cache/database | 5–50 ms |
| Database | Finds rows through indexes, returns results | 1–20 ms for indexed queries |

### How it works

A **client** never talks to "the server" directly in a real system. DNS can return different addresses per region, a CDN answers requests for images and scripts from a location close to the user, and a load balancer spreads the remaining requests over several identical app servers. Because any server can receive any request, the servers must be **stateless**: anything that must survive between requests (the logged-in user, the shopping cart) lives in a token, a cache or the database.

The database is usually the hardest part to scale, because it holds the state. That is why so many techniques in this course exist to protect it: caches in front of it, read replicas next to it, queues that smooth out writes, and sharding when one machine is no longer enough.

### Common mistakes

- Drawing one server and one database and calling it done. Ask "what happens when this box dies?" for every box.
- Keeping user sessions in server memory. Then a user is logged out whenever the load balancer sends them to another server.
- Forgetting the network. A call between two services in the same data centre takes around half a millisecond; a call across continents takes 100+ ms. Ten chained calls add up.
- Putting large files (images, videos) through the app servers and into the database instead of object storage and a CDN.

### Real-world example

When you open a product page in an online shop, the HTML may come from the app servers, but the product photos come from a CDN, the price and stock come from Redis (refreshed from SQL), and the "customers also bought" list comes from a separate recommendation service. Each piece has its own path, and the page still loads if the recommendation service is down; that box just stays empty.

### Try it yourself

1. Run `nslookup` (or `dig`) on a large website and on your own site, and compare the answers.
2. Open the browser's Network tab on a shopping site and find which requests go to a CDN and which go to the main API.
3. Draw the request path for "log in and view my orders" in a system you know, and mark which boxes keep state.
