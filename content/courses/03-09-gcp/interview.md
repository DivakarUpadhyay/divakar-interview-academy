## [Beginner|High] What is the GCP resource hierarchy?

Organisation (your domain) → folders (departments/environments) → projects → resources. Projects are the core unit: they hold resources, enabled APIs, quotas and are linked to a billing account. IAM policies and organisation policies set at higher levels are inherited by everything below.

## [Beginner|High] What is Cloud Run and why is it popular for .NET APIs?

A fully managed platform that runs any stateless HTTP container: you deploy an image (or source), get an HTTPS endpoint, automatic scaling from zero to many instances, per-request billing, revisions with traffic splitting, and integration with Secret Manager, Cloud SQL and Pub/Sub. ASP.NET Core containers run unchanged, just listen on the `PORT` environment variable.

## [Beginner|High] What are service accounts?

Identities for workloads rather than people. A Cloud Run service, VM or GKE workload runs as a service account, and IAM roles granted to that account decide what Google APIs it can call (e.g. `roles/cloudsql.client`, `roles/secretmanager.secretAccessor`). Client libraries pick up its credentials automatically; avoid downloading service account keys: use Workload Identity (Federation) instead.

## [Beginner|Medium] Compute Engine vs Cloud Run vs GKE vs App Engine?

Compute Engine: VMs with full control (legacy/IIS apps). Cloud Run: serverless containers, simplest for HTTP services and jobs. GKE: managed Kubernetes for complex microservice platforms (Autopilot reduces node management). App Engine: the original PaaS, now mostly replaced by Cloud Run for new work.

## [Intermediate|High] How do you connect a Cloud Run service to Cloud SQL for SQL Server securely?

Use a private IP Cloud SQL instance and connect from Cloud Run through VPC egress (Direct VPC egress or a Serverless VPC Access connector), or use the Cloud SQL Auth Proxy/connector which authorises with IAM and encrypts the connection. Run Cloud Run as a dedicated service account with `roles/cloudsql.client`, keep the password/connection string in Secret Manager mounted as an environment variable, and enable HA and backups on the instance.

## [Intermediate|High] Pub/Sub vs Cloud Tasks?

Pub/Sub is many-to-many event messaging: publishers send to topics and every subscription receives each message (fan-out, decoupling, streaming). Cloud Tasks is a queue of individual HTTP tasks targeted at one handler with explicit rate limits, scheduling and retries, like a background job queue. Use Pub/Sub for events, Cloud Tasks for controlled work dispatch.

## [Intermediate|High] What is BigQuery and when would you use it?

A serverless, columnar data warehouse that runs SQL over terabytes–petabytes without managing servers, billed by storage and bytes scanned (or reserved slots). Use it for analytics, reporting, log analysis and ML (BigQuery ML), not for OLTP. Partition and cluster tables and avoid `SELECT *` to control cost.

## [Intermediate|Medium] Cloud SQL vs Spanner vs Firestore vs Bigtable?

Cloud SQL: managed SQL Server/PostgreSQL/MySQL for typical regional relational apps. Spanner: horizontally scalable, globally consistent relational database for very large or global systems. Firestore: serverless document database with real-time sync for web/mobile. Bigtable: wide-column NoSQL for massive throughput time-series/analytical workloads.

## [Intermediate|Medium] How is a GCP VPC different from AWS/Azure networks?

GCP VPC networks are global resources: one VPC spans all regions with regional subnets, and instances in different regions communicate over Google's private network without peering. AWS VPCs and Azure VNets are regional and need peering or transit gateways to connect regions. Firewall rules in GCP apply at the VPC level and can target network tags or service accounts.

## [Advanced|Medium] How do you avoid service account keys in CI/CD?

Use Workload Identity Federation: configure a workload identity pool and provider trusting GitHub Actions' (or Azure DevOps') OIDC tokens, allow it to impersonate a deploy service account with minimal roles, and authenticate in the pipeline with `google-github-actions/auth`: short-lived tokens, nothing secret stored in the CI system.

## [Scenario|High] You need to deploy an ASP.NET Core API with a SQL Server database on GCP with minimal operations work. What do you build?

Containerise the API (Dockerfile listening on PORT), push to Artifact Registry with Cloud Build, deploy to Cloud Run with a dedicated service account, min instances 1 for low latency, secrets from Secret Manager; Cloud SQL for SQL Server (HA, backups, PITR, private IP) reached via VPC egress; Cloud Logging/Monitoring alerts on errors and latency; a global HTTPS load balancer with Cloud Armor if a custom domain and WAF are needed; budgets for cost control.

## [Scenario|Medium] Logs from your .NET app on Cloud Run show up as plain text without severity. How do you fix it?

Write structured JSON logs to stdout with a `severity` field (and `message`, trace fields): e.g. use a JSON console formatter or Google.Cloud.Diagnostics.AspNetCore3, so Cloud Logging parses levels and fields, and include the `logging.googleapis.com/trace` field to correlate logs with Cloud Trace requests.

## [Scenario|Medium] BigQuery costs are high because analysts run large queries. How do you reduce them?

Partition tables by date and cluster by common filters, require partition filters, avoid `SELECT *`, use materialised views and BI Engine for dashboards, set per-user/per-project custom quotas and `maximum_bytes_billed`, consider slot reservations (editions) for predictable spend, and review the most expensive queries in INFORMATION_SCHEMA jobs views.

## [Beginner|Medium] What are regions, zones and multi-regions in GCP?

A region is a geographic location (asia-south1 Mumbai) with three or more zones: isolated deployment areas within the region. Zonal resources (VMs, disks) live in one zone; regional resources replicate across zones (regional Cloud SQL HA, Cloud Run); multi-regional resources (Cloud Storage multi-region, BigQuery US/EU) replicate across regions for availability and proximity.

## [Intermediate|Medium] How do you control access to a Cloud Run service?

Public services allow `allUsers` the `roles/run.invoker` role; private services require callers with run.invoker (service accounts for service-to-service with ID tokens), Identity-Aware Proxy for employees, or ingress settings restricting traffic to internal/load balancer only. Combine with application-level auth (JWT from Identity Platform/Entra) for end users.
