---
title: Reliability, observability and disaster recovery
slug: reliability-observability-and-disaster-recovery
grade: Intermediate
priority: Medium
---

- **Redundancy everywhere:** multiple instances, availability zones, replicated databases, no single point of failure.
- **Failure handling:** timeouts, retries with backoff + jitter, circuit breakers, bulkheads, graceful degradation (show cached data), health checks.
- **Observability:** logs, metrics (golden signals: latency, traffic, errors, saturation), distributed traces; SLOs and alerts on symptoms users feel.
- **Deployments:** blue-green, canary releases, feature flags, automatic rollback.
- **Disaster recovery:** RPO (how much data you can lose) and RTO (how long you can be down) drive the design, backups (RPO hours), async geo-replication (minutes), sync replication (zero); regular restore drills.
- **Security:** authentication at the edge, least privilege between services, encryption in transit and at rest, secrets in a vault, WAF, DDoS protection.

### How it works

Failures are normal in large systems: disks die, deploys go wrong, a dependency slows down. Reliable systems **contain** failures instead of preventing all of them. Timeouts stop a slow call from tying up threads, circuit breakers stop sending requests to a dependency that is failing, bulkheads give each dependency its own limited pool so one can't use all the resources, and graceful degradation shows something useful (cached data, a smaller page) instead of an error.

Observability is how you find out what is happening without logging into servers: metrics tell you *that* something is wrong, traces tell you *where*, and logs tell you *why*. SLOs (for example "99.9% of checkout requests succeed in under 1 second over 30 days") turn that data into a clear signal for when to act.

### Common mistakes

- Backups that have never been restored. A backup only counts once a restore has been tested.
- Alerting on every CPU spike instead of on what users feel (errors, latency), so people learn to ignore alerts.
- Retries without backoff and jitter, which turn a small outage into a self-made overload ("retry storm").
- A disaster-recovery plan that depends on the failed region (scripts, secrets or DNS hosted there).

### Real-world example

During a cloud region incident, a company's status page stayed green because its checks ran in the same region. Afterwards they moved synthetic checks to two other regions, set SLO-based alerts on checkout success rate, rehearsed failover every quarter, and measured a real RTO of 20 minutes and RPO of under 1 minute with geo-replication.

### Try it yourself

1. Define two SLOs for an API you know and the alert that fires when each is at risk.
2. Add OpenTelemetry tracing to two services that call each other and follow one request in Jaeger or Application Insights.
3. Write an RPO and RTO for a small business system and choose a backup or replication setup that meets them.
