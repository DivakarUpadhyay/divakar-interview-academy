---
title: Load balancing and API gateways
slug: load-balancing-and-api-gateways
grade: Intermediate
priority: High
---

Clients → **DNS** (can balance across regions: Azure Traffic Manager/Front Door) → load balancer (L4 or L7) → service instances. Algorithms: round robin, least connections, consistent hashing (sticky by user/key), weighted. Health checks remove failed instances. Load balancers themselves are redundant (active-passive pairs or managed cloud services).

An **API gateway** adds authentication, rate limiting, request routing to microservices, response aggregation and API versioning (Azure API Management, YARP, Kong).

### How it works

An **L4** load balancer works with IP addresses and TCP connections and doesn't read the request; it is very fast and protocol-agnostic. An **L7** load balancer reads HTTP: it can route `/api/*` to one service and `/images/*` to another, terminate TLS, add headers and do cookie-based stickiness. Health checks call an endpoint such as `/health` every few seconds and remove instances that stop answering, which is what makes a group of servers behave like one reliable service.

An API gateway sits at the edge for many services and handles the cross-cutting work every service would otherwise repeat: checking tokens, rate limits, request logging and routing to the right backend.

### Common mistakes

- Sticky sessions as a substitute for stateless servers. When a sticky server dies, its users lose their sessions, and load gets uneven.
- Health checks that only return "OK" without checking dependencies, or that check *every* dependency, so one slow database takes all instances out at once. Keep a light liveness check and a separate readiness check.
- Putting business logic in the gateway. It becomes a hard-to-test monolith in front of your microservices.
- Forgetting that the load balancer and gateway need redundancy too.

### Real-world example

Azure Front Door routes users to the nearest region; in each region an Application Gateway (L7) sends traffic to a Kubernetes cluster, where the ingress controller routes paths to services. When one region fails its health probes, Front Door sends everyone to the other region within a minute or two, and users mostly see a slower page rather than an error.

### Try it yourself

1. Run two copies of a small API on different ports and put YARP or Nginx in front with round robin.
2. Stop one copy and see how quickly the health check removes it.
3. Add path-based routing so `/api/orders` and `/api/products` go to different backends.
