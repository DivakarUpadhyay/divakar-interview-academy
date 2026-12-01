---
title: Statistics, parameter sniffing and Query Store
slug: statistics-parameter-sniffing-and-query-store
grade: Advanced
priority: High
---

- **Statistics**: histograms of value distribution that the optimizer uses to estimate row counts. Auto-created/updated; refresh with `UPDATE STATISTICS` or maintenance jobs.
- **Parameter sniffing**: the first execution's parameter values shape the cached plan; a plan good for a small customer can be terrible for a huge one. Fixes: `OPTION (RECOMPILE)`, `OPTIMIZE FOR (@p UNKNOWN)` or a specific value, splitting procs, plan forcing in Query Store, SQL 2022's Parameter Sensitive Plan optimisation.
- **Query Store** (2016+): records queries, plans and runtime stats over time; find regressed queries and force a known-good plan.
- **Index maintenance**: fragmentation matters less on SSDs; prioritise statistics updates. Rebuild (offline/online) vs reorganise.

### How it works

Statistics are a histogram of up to 200 steps per column (or index) that tell the optimizer how values are spread: how many orders customer 42 has, how many rows are `Status = 'Open'`. They are updated automatically when enough rows change, and since SQL Server 2016 large tables update after a smaller share of changes than before. When statistics are stale, row estimates are wrong and the plan is wrong.

Parameter sniffing is a side effect of plan caching: the plan is built for the first value it sees and reused for all others. Query Store records every query's plans and their run times, so when a query suddenly gets slower, you can see exactly when its plan changed and force the old one back.

### Common mistakes

- Fixing a sniffing problem by restarting SQL Server or clearing the whole plan cache. It works until the next "bad" first call.
- Adding `OPTION (RECOMPILE)` to a query that runs thousands of times a second. Compiling costs CPU; use it on heavy, less frequent queries.
- Rebuilding all indexes every night "for fragmentation" while statistics on fast-growing tables stay stale. Update statistics more often instead.
- Leaving Query Store off. On SQL Server 2022 it is on by default for new databases; turn it on for older ones too.

### Real-world example

A "customer orders" procedure ran in 50 ms for months, then suddenly took 30 seconds for everyone. After a restart, the first call came from a customer with 2 orders, so SQL Server cached a nested-loops plan, which was terrible for big customers with 2 million orders. Query Store showed two plans for the same query; forcing the good one fixed it in minutes, and the team later added `OPTIMIZE FOR UNKNOWN`.

### Try it yourself

1. Create a table where one customer has 1 row and another has 500,000. Call a procedure for each first and compare plans.
2. Look at a statistics object with `DBCC SHOW_STATISTICS ('dbo.Orders', 'IX_Orders_Customer_Date')`.
3. Turn on Query Store on a test database and find the top queries by CPU in SSMS.
