---
title: Choosing the database: SQL vs NoSQL
slug: choosing-the-database-sql-vs-nosql
grade: Intermediate
priority: High
---

| Type | Examples | Strengths | Use for |
|---|---|---|---|
| **Relational (SQL)** | SQL Server, PostgreSQL, MySQL, Azure SQL | ACID transactions, joins, constraints, mature tooling | Orders, payments, inventory, most business data |
| Key-value | Redis, DynamoDB | Very fast simple lookups | Cache, sessions, counters, leaderboards |
| Document | MongoDB, Cosmos DB | Flexible JSON documents, easy scaling | Catalogs, user profiles, content |
| Wide-column | Cassandra, ScyllaDB | Massive write throughput, time-ordered data | IoT telemetry, messaging history, activity logs |
| Graph | Neo4j, Cosmos DB Gremlin | Relationships and traversals | Social graphs, recommendations, fraud |
| Time-series | InfluxDB, TimescaleDB, Azure Data Explorer | Time-bucketed metrics | Monitoring, sensors |
| Search | Elasticsearch, Azure AI Search | Full-text search, ranking, facets | Product search, logs |
| Object storage | Azure Blob, S3 | Huge files cheaply | Images, videos, backups |
| Vector | pgvector, Azure AI Search vectors, Qdrant | Similarity search on embeddings | AI/RAG, recommendations |

Default: **start with a relational database** unless a specific need (massive scale for simple access patterns, flexible schema, special query type) points elsewhere. Many systems are polyglot: SQL for transactions + Redis + Blob + search index.

### How it works

Start from the **access patterns**: what the main queries are, how often they run, and how much data they touch. Relational databases are flexible: you can ask new questions with joins and indexes long after the schema was designed, and transactions keep related changes correct. Many NoSQL stores are built for one access pattern at huge scale: look up by key, write time-ordered events fast, or store self-contained documents. They scale out more easily, but questions you didn't plan for can be slow or impossible.

### Common mistakes

- Choosing MongoDB "because the schema might change". SQL handles schema changes well with migrations, and the data usually has a structure anyway.
- Choosing Cassandra or DynamoDB, then needing ad-hoc reports and joins. Plan an export to a warehouse for analytics.
- Storing images and files in the database instead of object storage.
- Splitting into several databases before one well-indexed relational database has actually run out of capacity.

### Real-world example

An e-commerce company keeps orders, payments and stock in Azure SQL (transactions matter), product descriptions and attributes in Cosmos DB (flexible per category, read-heavy, global), sessions and carts in Redis, search in Azure AI Search, and images in Blob Storage. Each store handles the job it is best at, and change events keep the search index and caches in sync.

### Try it yourself

1. For a hospital system, choose a database type for patient records, appointment slots, device telemetry and scanned documents, and justify each.
2. Model "users follow users" in SQL and as a graph, and write the query for "friends of friends" in both.
3. List three questions a key-value store can't answer efficiently that SQL can.
