## [Beginner|High] What are regions and availability zones?

A region is a geographic area (Mumbai, Singapore, Tokyo…) containing multiple isolated availability zones: separate data centres with independent power, cooling and networking connected by low-latency links. Deploying across at least two AZs protects against a data-centre failure; multiple regions protect against regional outages and serve global users.

## [Beginner|High] Explain the shared responsibility model.

AWS is responsible for security *of* the cloud: physical data centres, hardware, networking, virtualisation and the internals of managed services. The customer is responsible for security *in* the cloud, IAM users and policies, data and its encryption, network configuration (security groups), OS patching on EC2, application code and secrets. The split shifts with the service: more customer responsibility on EC2, less on Lambda/S3.

## [Beginner|High] What is IAM and what is the difference between a user and a role?

IAM controls who can do what on which AWS resources using JSON policies. A user is a long-term identity (person or legacy app) with credentials; a role is an identity without permanent credentials that is assumed to obtain temporary credentials: used by EC2 instances, ECS tasks, Lambda functions, other accounts and federated users. Applications should use roles, not access keys.

## [Beginner|High] EC2 vs Elastic Beanstalk vs ECS/Fargate vs Lambda for hosting a .NET API?

EC2: full VMs you manage (good for legacy IIS apps). Elastic Beanstalk: PaaS that provisions EC2, load balancing and scaling for you, quick hosting. ECS on Fargate: run containers without managing servers, the common choice for containerised ASP.NET Core microservices. Lambda: functions billed per request that scale to zero, great for event-driven or spiky APIs, with cold starts and time limits (15 min).

## [Beginner|High] What is S3 and what are storage classes?

Simple Storage Service: object storage for files of any size in buckets, highly durable (11 nines), accessed over HTTPS/SDK. Storage classes trade price vs access speed: Standard (frequent), Intelligent-Tiering (automatic), Standard-IA/One Zone-IA (infrequent), Glacier Instant/Flexible/Deep Archive (archives). Lifecycle rules move objects between classes automatically.

## [Intermediate|High] How do you host SQL Server on AWS?

Amazon RDS for SQL Server (managed: backups, patching, Multi-AZ failover, read replicas on Enterprise; licence included), RDS Custom for SQL Server (OS access, BYOL), or SQL Server on EC2 (full control, Always On, SSIS/SSRS on the box). Place databases in private subnets, restrict security groups to the app tier, encrypt with KMS and store credentials in Secrets Manager.

## [Intermediate|High] Security group vs network ACL?

Security groups are stateful firewalls attached to instances/network interfaces with allow rules only: return traffic is automatically allowed. Network ACLs are stateless rules on subnets with both allow and deny, evaluated in order, requiring explicit rules for return traffic. Security groups are the primary control; NACLs add coarse subnet-level protection.

## [Intermediate|High] SQS vs SNS vs EventBridge?

SQS is a message queue: consumers pull messages, each processed by one consumer, with retries and DLQs (decoupling and buffering). SNS is pub/sub, a message published to a topic is pushed to all subscribers (fan-out, notifications). EventBridge is an event bus with content-based routing rules from AWS services, SaaS and apps, plus a scheduler, for event-driven architectures. Common combination: SNS/EventBridge fan-out to several SQS queues.

## [Intermediate|High] What is DynamoDB and how do you design keys?

A fully managed NoSQL key-value/document database with consistent single-digit-ms latency at any scale. Items are stored by partition key (and optional sort key); design starts from access patterns: choose a high-cardinality partition key to spread load, a sort key for ranges/ordering, and GSIs for other access patterns (often single-table design). Use on-demand or provisioned capacity with auto scaling.

## [Intermediate|Medium] ALB vs NLB vs API Gateway?

ALB is a layer-7 HTTP/HTTPS load balancer with host/path routing, WebSockets and TLS termination: for web apps and containers. NLB is layer 4 (TCP/UDP), extremely fast with static IPs, for non-HTTP protocols or extreme throughput. API Gateway is a managed API front door with authentication, throttling, API keys, request validation and direct Lambda integration, for public/serverless APIs.

## [Intermediate|Medium] How do you manage secrets for a .NET app on AWS?

Store them in Secrets Manager (with rotation for database credentials) or SSM Parameter Store (SecureString), grant the app's IAM role permission to read only those secrets, and load them into `IConfiguration` at startup with the AWS configuration provider or SDK. No secrets in appsettings, environment files in source control or container images.

## [Advanced|Medium] How do you make an application highly available on AWS?

Run stateless app instances/tasks in at least two AZs behind an ALB with health checks and auto scaling; use Multi-AZ databases (RDS/Aurora) and replicated storage (S3); externalise sessions (ElastiCache/DynamoDB); use queues to absorb spikes; Route 53 health checks and failover routing to a second region for disaster recovery; automate infrastructure with IaC and test failures.

## [Advanced|Medium] What are the pillars of the AWS Well-Architected Framework?

Operational excellence (automation, observability, runbooks), Security (identity, protection, detection), Reliability (recover from failure, scale), Performance efficiency (right resources, experiment), Cost optimisation (pay for what you need) and Sustainability (minimise environmental impact). AWS offers a Well-Architected Tool to review workloads against them.

## [Scenario|High] Your ASP.NET Core API on ECS must read files from S3 and connect to RDS SQL Server. How do you set up access securely?

Give the ECS task a task IAM role with a least-privilege policy for the specific S3 bucket/prefix; the AWS SDK picks up temporary credentials automatically. Put RDS in private subnets with a security group allowing port 1433 only from the ECS service's security group; store the DB credentials in Secrets Manager (readable by the task role) and load them at startup; enforce TLS (`Encrypt=True`) and KMS encryption at rest.

## [Scenario|Medium] A company is moving from Azure to AWS. How would you map their stack (App Service, Azure SQL, Blob, Service Bus, Key Vault, App Insights)?

App Service → Elastic Beanstalk, App Runner or ECS Fargate; Azure SQL → RDS for SQL Server (or Aurora PostgreSQL if re-platforming); Blob Storage → S3; Service Bus queues/topics → SQS/SNS (or Amazon MQ for AMQP compatibility); Key Vault → Secrets Manager + KMS; Application Insights → CloudWatch + X-Ray/OpenTelemetry; Azure DevOps pipelines can deploy to AWS or move to GitHub Actions/CodePipeline. Migrate data with AWS DMS and test performance and IAM thoroughly.

## [Scenario|Medium] Your AWS bill doubled this month. How do you investigate and reduce it?

Use Cost Explorer grouped by service, account and tags to find the jump (often data transfer, NAT gateway traffic, oversized RDS/EC2, forgotten resources or logging volume). Fix: right-size or stop idle resources, Savings Plans for steady compute, S3 lifecycle policies, VPC endpoints to avoid NAT charges for S3/DynamoDB traffic, reduce CloudWatch log retention, set Budgets alerts and tagging policies to prevent recurrence.
