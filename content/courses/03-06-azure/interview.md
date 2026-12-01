## [Beginner|High] What are IaaS, PaaS and SaaS? Give Azure examples.

IaaS provides virtualised infrastructure: you manage OS and above (Azure VMs, VM Scale Sets). PaaS provides a managed platform, you deploy code and data, Azure handles OS, patching and scaling (App Service, Azure SQL Database, Functions, Container Apps). SaaS is complete software you just use (Microsoft 365). Serverless (Functions, Logic Apps) is PaaS that scales to zero and bills per use.

## [Beginner|High] Explain the Azure resource hierarchy.

Entra ID tenant → management groups (policy and RBAC across subscriptions) → subscriptions (billing and access boundary, quotas) → resource groups (containers for resources sharing a lifecycle) → resources (web apps, databases). RBAC and Azure Policy inherit downward. A resource belongs to exactly one resource group; resources in a group can be in different regions.

## [Beginner|High] What is a managed identity and why use it?

An automatically managed identity in Entra ID for an Azure resource (App Service, Functions, VM, AKS pod via workload identity) that lets code authenticate to other Azure services (Key Vault, Storage, SQL, Service Bus) without storing any credentials. Azure handles the credentials and rotation. System-assigned is tied to one resource's lifecycle; user-assigned is a standalone identity shared by several resources. In code, use `DefaultAzureCredential`.

## [Beginner|High] What are deployment slots in App Service?

Live apps with their own hostnames (e.g. `app-staging.azurewebsites.net`) within the same App Service plan (Standard tier and above). You deploy to staging, warm it up and test, then **swap** with production: near-zero downtime and instant rollback by swapping back. Slot-specific (sticky) settings stay with the slot (e.g. connection strings for staging).

## [Beginner|Medium] What are availability zones and region pairs?

Availability zones are physically separate datacenters within a region with independent power, cooling and networking; deploying across zones (zone-redundant services) protects against a datacenter failure (99.99% SLA for VMs across zones). Region pairs are two regions in the same geography used for disaster recovery (geo-redundant storage replication, sequential platform updates, prioritised recovery).

## [Intermediate|High] Service Bus vs Event Grid vs Event Hubs: when do you use each?

Service Bus is for high-value business **messages** between services where every message must be processed: queues/topics, FIFO with sessions, transactions, duplicate detection, dead-lettering (orders, payments). Event Grid routes discrete events (something happened) to subscribers via push with filtering: reacting to blob uploads, resource changes or custom app events. Event Hubs ingests high-volume event streams (telemetry, logs, IoT) with partitions, retention and replay for stream processing.

## [Intermediate|High] What are Azure Functions triggers and bindings? Which hosting plan would you choose?

A trigger starts the function (HTTP, Timer, Service Bus, Blob, Queue, Event Grid, Event Hubs, Cosmos DB change feed); exactly one per function. Bindings declaratively connect to data as inputs/outputs (read a blob, write to a queue) without SDK code. Plans: Flex Consumption (serverless, scale to zero, VNet, the default choice for new apps), Premium (pre-warmed, no cold start, long runs), Dedicated/App Service plan (predictable cost), Container Apps. For .NET, use the isolated worker model.

## [Intermediate|High] What are Durable Functions?

An extension of Azure Functions for stateful workflows in code. An orchestrator function coordinates activity functions, and state is checkpointed automatically (event sourcing in storage), so workflows can run for days and survive restarts. Patterns: function chaining, fan-out/fan-in, async HTTP APIs (status endpoint), monitoring loops, human interaction (wait for an external event with timeout), durable entities. Orchestrator code must be deterministic (no `DateTime.Now`, no direct I/O).

## [Intermediate|High] How do you choose between Azure SQL Database and Cosmos DB?

Azure SQL: relational data, complex joins and transactions, strong consistency, reporting, existing SQL skills, most line-of-business apps. Cosmos DB: globally distributed apps needing low latency at any scale, flexible schema JSON documents, massive throughput with predictable performance, multi-region writes, tunable consistency, e.g. catalogues, IoT, user profiles, gaming. Cosmos requires careful partition key design and RU cost planning.

## [Intermediate|High] What are Cosmos DB consistency levels?

From strongest to weakest: Strong (linearizable reads, always latest), Bounded Staleness (reads lag by at most K versions or T time), Session (default, read-your-own-writes within a session), Consistent Prefix (never see out-of-order writes), Eventual (no ordering guarantee, lowest latency/cost). Stronger consistency means higher latency and RU cost, and Strong limits multi-region writes.

## [Intermediate|Medium] What is the difference between blob access tiers?

Hot (frequent access, highest storage cost, lowest access cost), Cool (infrequent, 30-day minimum), Cold (rare, 90-day minimum), Archive (offline, cheapest storage, 180-day minimum, rehydration takes hours). Lifecycle management rules can automatically move blobs between tiers or delete them based on age.

## [Intermediate|Medium] How do you secure secrets for an app hosted in Azure?

Store them in Azure Key Vault; give the app a managed identity with the "Key Vault Secrets User" RBAC role; read them via the Key Vault configuration provider or App Service Key Vault references; enable soft delete and purge protection; use private endpoints; rotate secrets (or eliminate them by using managed identity auth to SQL, Storage and Service Bus directly); never store secrets in appsettings.json or source control.

## [Intermediate|Medium] What is Azure API Management used for?

A managed API gateway in front of backend APIs (App Service, Functions, AKS, on-prem): central entry point, JWT/OAuth validation, subscription keys, rate limiting and quotas, request/response transformation, caching, versioning and revisions, mock responses, analytics, and a developer portal for consumers. Policies are XML snippets applied at global, product, API or operation scope.

## [Advanced|High] How would you design a highly available, globally distributed web app on Azure?

Deploy the stateless app tier to two or more regions (App Service/Container Apps/AKS), each zone-redundant; put Azure Front Door in front for global load balancing, failover, WAF and CDN; data: Azure SQL with auto-failover groups (or Cosmos DB with multi-region writes); geo-redundant storage; Service Bus geo-disaster recovery/replication; Key Vault per region; health probes and automated failover; IaC for identical environments; test failover regularly; monitor with Application Insights; define RTO/RPO targets and back up accordingly.

## [Advanced|Medium] How do you reduce Azure costs for an application?

Right-size SKUs using metrics and Advisor; autoscale with sensible minimums; use reserved instances/savings plans for steady workloads; serverless/scale-to-zero (Flex Consumption, Container Apps) for spiky ones; spot VMs for interruptible batch; storage lifecycle tiers; shut down dev/test outside hours; delete orphaned resources; use caching to reduce database tier needs; set budgets and alerts; tag resources for cost allocation; consider Azure Hybrid Benefit for Windows/SQL licences.

## [Scenario|High] Your App Service API slows down every day at 9 AM and CPU hits 100%. What do you do?

Short term: configure **autoscale** rules (scale out on CPU > 70% and schedule-based scale-out before 9 AM). Investigate root cause with Application Insights (slow requests, dependencies, profiler): expensive queries (add indexes, caching), sync-over-async, chatty calls, large payloads. Consider caching hot data in Redis, moving heavy work to queues and background workers, and scaling up the plan if a single instance is undersized. Verify with load tests.

## [Scenario|High] An order API must notify inventory, billing and email services reliably when an order is placed. Design it on Azure.

The API saves the order and writes an outbox record in the same transaction; a background publisher sends an `OrderPlaced` message to a **Service Bus topic**. Inventory, billing and email each have their own subscription (with filters if needed), processed by Functions/Container Apps workers with peek-lock, retries, dead-letter queue monitoring and idempotent handlers (dedupe by MessageId). Managed identities for access, Application Insights distributed tracing across services, alerts on DLQ count.

## [Scenario|High] A developer's connection string with the SQL admin password was found in appsettings.json in the repo. How do you fix the design?

Rotate the password immediately. Switch the app to **Entra ID authentication** for Azure SQL with a managed identity (`Authentication=Active Directory Default` in the connection string, create a contained user `FROM EXTERNAL PROVIDER` with minimal roles): no password at all. Put any remaining secrets in Key Vault with Key Vault references. Enable secret scanning in the repo and remove SQL admin usage from apps.

## [Scenario|Medium] Users in Europe complain the India-hosted site is slow. What can you do?

Put Azure Front Door (CDN + global edge, TLS termination, caching static content and cacheable API responses) in front; serve static assets from the CDN; compress and optimise payloads; deploy a read-only or full secondary region in Europe with Front Door latency-based routing; replicate data (Cosmos DB multi-region or Azure SQL geo-replica for reads); check data residency requirements first.

## [Scenario|Medium] Blob uploads must trigger thumbnail generation automatically. Which services?

Blob Storage (uploads via SAS or managed identity) → **Event Grid** `BlobCreated` event (filtered by container/suffix) → Azure Function (Event Grid trigger, Flex Consumption) that generates the thumbnail and writes it to a `thumbnails` container with an output binding. Add retries/dead-lettering on the Event Grid subscription, and Application Insights for monitoring. For high volume, put a Service Bus/Storage queue between them.
