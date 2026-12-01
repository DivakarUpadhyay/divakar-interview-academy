---
title: Staging area and the medallion architecture
slug: staging-area-and-the-medallion-architecture
grade: Basic
priority: High
---

**Staging** = a landing zone holding raw extracted data, usually truncated and reloaded each run. Benefits: decouples extraction from transformation, reduces load on sources (extract once), allows reprocessing, simplifies debugging and reconciliation.

**Medallion architecture** (lakehouse):

| Layer | Content |
|---|---|
| **Bronze** | Raw data as ingested (append-only, full history) |
| **Silver** | Cleaned, deduplicated, conformed, validated |
| **Gold** | Business-level aggregates and star schemas for reporting |
