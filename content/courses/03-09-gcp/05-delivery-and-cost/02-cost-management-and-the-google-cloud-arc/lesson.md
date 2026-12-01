---
title: Cost management and the Google Cloud Architecture Framework
slug: cost-management-and-the-google-cloud-architecture-framework
grade: Intermediate
priority: Medium
---

- Pricing perks: **sustained use discounts** (automatic for VMs running much of the month), committed use discounts (1/3 years), Spot VMs, per-second billing, Cloud Run scale-to-zero, free tier.
- Controls: budgets and alerts, billing export to BigQuery for analysis, labels for cost allocation, recommender (idle VMs, oversized instances), lifecycle rules on buckets, BigQuery cost control (partitioned/clustered tables, `maximum_bytes_billed`, avoid `SELECT *`).
- **Architecture Framework pillars:** system design, operational excellence, security/privacy/compliance, reliability, cost optimisation, performance optimisation (plus sustainability guidance).
