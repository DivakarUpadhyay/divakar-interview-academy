---
title: Orchestration and scheduling
slug: orchestration-and-scheduling
grade: Intermediate
priority: Medium
---

- **SQL Server Agent**: schedules SSIS packages/T-SQL jobs on-prem, with steps, retries and notifications.
- **Azure Data Factory / Fabric pipelines**: triggers (schedule, tumbling window, storage event), activities (Copy, Data Flow, Stored Procedure, Notebook), dependencies, parameters, integration runtimes (Azure, self-hosted for on-prem sources, Azure-SSIS IR to run SSIS packages in the cloud).
- **Apache Airflow**: DAGs in Python.
- Design for dependencies (dimensions before facts), retries with backoff, timeouts, and alerting.
