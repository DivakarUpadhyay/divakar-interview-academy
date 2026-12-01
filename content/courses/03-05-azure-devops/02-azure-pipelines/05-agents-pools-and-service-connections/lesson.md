---
title: Agents, pools and service connections
slug: agents-pools-and-service-connections
grade: Intermediate
priority: Medium
---

- **Microsoft-hosted agents**: fresh VM per job, preinstalled tools, no maintenance; limited free minutes/parallel jobs; no access to private networks.
- **Self-hosted agents**: your VM/container; persistent caches; reach on-prem/private resources; you patch them. Scale with VM scale set agents or Managed DevOps Pools.
- **Parallel jobs**: licensed concurrency.
- **Service connections**: secure, reusable credentials to external systems: Azure Resource Manager (prefer workload identity federation: no secrets to rotate), Docker registry, Kubernetes, GitHub, generic. Restrict per pipeline and add approvals.
- **Agent capabilities/demands**: route jobs to agents with required tools.
