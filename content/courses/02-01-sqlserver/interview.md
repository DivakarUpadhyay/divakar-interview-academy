## [Beginner|High] What is the difference between DELETE, TRUNCATE and DROP?

DELETE (DML) removes rows one by one, supports WHERE, fires triggers, logs each row and keeps the identity counter. TRUNCATE (DDL) removes all rows by deallocating pages, is minimally logged and much faster, resets IDENTITY, doesn't fire triggers and isn't allowed on tables referenced by a foreign key. DROP removes the whole table definition, data, indexes and permissions. In SQL Server all three can be rolled back inside an explicit transaction.

## [Beginner|High] What are the different types of joins?

INNER JOIN (matching rows in both), LEFT/RIGHT OUTER JOIN (all rows from one side + matches, NULLs otherwise), FULL OUTER JOIN (all rows from both), CROSS JOIN (Cartesian product), SELF JOIN (table joined to itself, e.g. employee–manager). T-SQL also has CROSS APPLY/OUTER APPLY for correlated table expressions. Physical algorithms: nested loops, merge, hash.

## [Beginner|High] What is the difference between WHERE and HAVING?

WHERE filters individual rows **before** grouping and can't use aggregates. HAVING filters groups after GROUP BY and can use aggregates (`HAVING COUNT(*) > 5`). Put non-aggregate conditions in WHERE for performance: fewer rows get grouped.

## [Beginner|High] What is a primary key vs a unique key vs a foreign key?

Primary key: uniquely identifies each row, NOT NULL, one per table, creates a clustered index by default. Unique key: enforces uniqueness on other columns, allows one NULL in SQL Server, many per table, creates a non-clustered index by default. Foreign key: a column referencing another table's primary/unique key to enforce referential integrity (with cascade options).

## [Beginner|High] What is normalisation? Explain 1NF, 2NF and 3NF.

Organising tables to reduce redundancy and update anomalies. 1NF: atomic columns and no repeating groups. 2NF: 1NF and every non-key column depends on the **whole** primary key (no partial dependency, relevant for composite keys). 3NF: 2NF and no transitive dependency (non-key columns depend only on the key, e.g. move DeptName out of Employees into Departments). Data warehouses deliberately denormalise for read speed.

## [Beginner|High] Clustered vs non-clustered index?

A clustered index sorts and stores the table's data rows in key order: the leaf level is the data; only one per table. A non-clustered index is a separate structure with key columns and a pointer (clustered key or RID) back to the row; up to 999 per table. Clustered is ideal for range queries on the key; non-clustered for selective lookups on other columns, ideally covering with INCLUDE columns.

## [Beginner|High] Write a query to find the second (or Nth) highest salary.

```sql
-- Handles ties correctly; change 2 to N
SELECT DISTINCT Salary FROM (
    SELECT Salary, DENSE_RANK() OVER (ORDER BY Salary DESC) AS rnk FROM dbo.Employees
) t WHERE rnk = 2;

-- Alternative
SELECT MAX(Salary) FROM dbo.Employees WHERE Salary < (SELECT MAX(Salary) FROM dbo.Employees);

-- OFFSET/FETCH
SELECT DISTINCT Salary FROM dbo.Employees ORDER BY Salary DESC OFFSET 1 ROWS FETCH NEXT 1 ROWS ONLY;
```

## [Beginner|High] How do you find and delete duplicate rows?

```sql
-- find
SELECT Email, COUNT(*) AS Cnt FROM dbo.Customers GROUP BY Email HAVING COUNT(*) > 1;

-- delete all but one (keep lowest Id)
WITH d AS (
    SELECT *, ROW_NUMBER() OVER (PARTITION BY Email ORDER BY CustomerId) AS rn FROM dbo.Customers
)
DELETE FROM d WHERE rn > 1;
```

Then add a UNIQUE constraint so it can't happen again.

## [Beginner|Medium] What is the difference between UNION and UNION ALL?

UNION combines result sets and removes duplicates (requires a sort/hash → slower). UNION ALL keeps all rows including duplicates and is faster. Both need the same number of columns with compatible types. Use UNION ALL unless you specifically need deduplication.

## [Beginner|Medium] What is the difference between CHAR, VARCHAR, NCHAR and NVARCHAR?

CHAR(n)/NCHAR(n) are fixed-length (padded with spaces); VARCHAR(n)/NVARCHAR(n) are variable-length. N-types store Unicode (UTF-16, 2 bytes per character for most), needed for Hindi, Chinese etc.; non-N types use 1 byte per character in the column's code page (or UTF-8 collations in 2019+). `MAX` variants hold up to 2 GB. Prefix Unicode literals with `N'...'`.

## [Intermediate|High] Explain ROW_NUMBER, RANK and DENSE_RANK.

All are window ranking functions. For salaries 100, 90, 90, 80: ROW_NUMBER gives 1,2,3,4 (unique, arbitrary order among ties), RANK gives 1,2,2,4 (ties share a rank, gaps follow), DENSE_RANK gives 1,2,2,3 (ties share, no gaps). Use ROW_NUMBER for deduplication and paging, DENSE_RANK for "Nth highest" with ties.

## [Intermediate|High] What is a CTE? When would you use a recursive CTE?

A Common Table Expression (`WITH name AS (...)`) is a named temporary result set for a single statement: improves readability, can be referenced multiple times in that statement, and supports recursion. A recursive CTE has an anchor member UNION ALL a recursive member referencing the CTE; used for hierarchies (org charts, category trees, bill of materials) and generating sequences. Default max recursion 100 (`OPTION (MAXRECURSION n)`).

## [Intermediate|High] Stored procedure vs function?

Procedures can return multiple result sets, output parameters and an integer return code; can modify data, use transactions and TRY/CATCH; are called with EXEC and can't be used inside SELECT. Functions return a scalar or a table, must be side-effect free (no INSERT/UPDATE to tables), can't use TRY/CATCH or transactions, and can be used in SELECT/WHERE/JOIN/APPLY. Prefer inline TVFs for reusable query logic.

## [Intermediate|High] What are the transaction isolation levels in SQL Server?

READ UNCOMMITTED (dirty reads possible; `NOLOCK`), READ COMMITTED (default; no dirty reads), REPEATABLE READ (no non-repeatable reads), SERIALIZABLE (no phantoms; range locks), SNAPSHOT (row versioning, consistent view as of transaction start, readers don't block writers), and READ COMMITTED SNAPSHOT (database setting making read committed use versioning per statement; default in Azure SQL Database). Higher isolation = more consistency, more blocking.

## [Intermediate|High] What is a deadlock and how do you handle it?

Two (or more) transactions each hold locks the other needs, so neither can proceed. SQL Server's lock monitor detects it and kills the cheapest transaction (error 1205). Investigate with the `system_health` Extended Events session (deadlock graphs). Prevent: access tables in a consistent order, keep transactions short, add indexes so fewer rows are locked, avoid user interaction inside transactions, use RCSI/SNAPSHOT for readers; and retry 1205 in the application.

## [Intermediate|High] Temp table vs table variable vs CTE?

Temp tables (`#t`) live in tempdb for the session/proc, have statistics, support any indexes, and are rolled back with transactions: good for larger intermediate data. Table variables (`@t`) are scoped to the batch, have no column statistics (estimates improved by 2019 deferred compilation), aren't affected by rollback, best for small sets. CTEs aren't stored at all, they're inlined into the single statement.

## [Intermediate|High] What makes a query non-SARGable? Give examples.

Using functions, calculations or conversions on an indexed column in WHERE/JOIN prevents index seeks: `WHERE YEAR(OrderDate) = 2026`, `WHERE ISNULL(Col, 0) = 5`, `WHERE Col + 1 = 10`, `LIKE '%abc'`, implicit conversions (nvarchar parameter vs varchar column). Rewrite as ranges or move the calculation to the parameter side: `OrderDate >= '2026-01-01' AND OrderDate < '2027-01-01'`.

## [Intermediate|Medium] What is the difference between ISNULL and COALESCE?

ISNULL(expr, replacement) is T-SQL-specific, takes two arguments, and returns the data type of the first. COALESCE(a, b, c, ...) is ANSI standard, takes many arguments, returns the first non-NULL and uses data type precedence; it's internally a CASE expression (may evaluate subqueries twice). Nullability of computed results also differs.

## [Intermediate|Medium] What are the magic tables in triggers?

`inserted` and `deleted`: virtual tables available inside DML triggers (and OUTPUT clauses). INSERT: `inserted` has new rows. DELETE: `deleted` has removed rows. UPDATE: `deleted` holds old values and `inserted` new values. Triggers fire once per statement, so always write set-based logic that handles multiple rows.

## [Advanced|High] What is parameter sniffing and how do you fix it?

When a parameterised query/proc compiles, the optimizer "sniffs" the first parameter values to estimate row counts and caches that plan. If data is skewed, later calls with different values reuse a plan that's bad for them (e.g. a nested-loop plan built for a customer with 5 orders reused for one with 5 million). Fixes: `OPTION (RECOMPILE)` for infrequent queries, `OPTIMIZE FOR UNKNOWN`/specific value, local variables (generic estimate), separate procedures for different data shapes, Query Store plan forcing, and SQL Server 2022's Parameter Sensitive Plan optimisation.

## [Advanced|High] How do you approach tuning a slow query?

1) Reproduce and measure (`SET STATISTICS IO, TIME ON`, actual execution plan, Query Store history). 2) Read the plan: scans on large tables, key lookups, bad estimates, spills, implicit conversions, parallelism issues. 3) Fix the query: SARGable predicates, remove `SELECT *`, avoid scalar UDFs/cursors (set-based), rewrite correlated subqueries, correct data types. 4) Fix indexes: covering/composite indexes in the right column order, filtered indexes, remove unused. 5) Update statistics; handle parameter sniffing. 6) Check blocking/waits (`sys.dm_exec_requests`, `sp_WhoIsActive`). 7) Validate the improvement and watch write overhead.

## [Advanced|Medium] What does NOLOCK do and why is it dangerous?

`WITH (NOLOCK)` = READ UNCOMMITTED for that table: no shared locks, so it isn't blocked by writers. Dangers: dirty reads of uncommitted data that may roll back, missing or duplicate rows due to page splits during scans, and errors (601) on data movement. It isn't a performance fix for blocking: use READ COMMITTED SNAPSHOT isolation instead, which gives non-blocking reads of committed data.

## [Advanced|Medium] Explain the backup types and recovery models.

Recovery models: SIMPLE (log truncated at checkpoint, no log backups, restore only to the last full/diff), FULL (all logged, log backups required, point-in-time restore), BULK_LOGGED (minimal logging for bulk ops, point-in-time limited). Backups: Full (whole DB), Differential (changes since the last full), Transaction log (log records since the last log backup, keeps the log from growing in FULL). Restore sequence: full → latest differential → all log backups in order (`STOPAT` for point in time). Test restores regularly.

## [Advanced|Low] What is lock escalation?

When a single statement acquires roughly 5,000+ row/page locks on one object, SQL Server may escalate to a table (or partition) lock to save memory, which increases blocking. Mitigate by batching large modifications (e.g. 4,000 rows at a time), proper indexes, `ALTER TABLE ... SET (LOCK_ESCALATION = AUTO)` for partitioned tables, or row versioning isolation.

## [Scenario|High] A report query that used to take 2 seconds now takes 2 minutes. Nothing in the code changed. What do you check?

Something changed in data or plans. Check Query Store for a **plan regression** (different plan since date X) and force the old plan as a stopgap; check statistics staleness after big data loads (update them); parameter sniffing (different first-call parameters); data growth crossing a threshold; new blocking (`sp_WhoIsActive`, wait stats); index changes or dropped indexes; server pressure (memory grants, tempdb spills, CPU). Then fix permanently with indexes/query rewrite.

## [Scenario|High] Write a query to get each department's top 3 earners.

```sql
WITH ranked AS (
    SELECT e.*, DENSE_RANK() OVER (PARTITION BY DeptId ORDER BY Salary DESC) AS rnk
    FROM dbo.Employees e
)
SELECT d.DeptName, r.FullName, r.Salary, r.rnk
FROM ranked r JOIN dbo.Departments d ON d.DeptId = r.DeptId
WHERE r.rnk <= 3
ORDER BY d.DeptName, r.rnk;
```

Use ROW_NUMBER for exactly 3 rows per department regardless of ties; DENSE_RANK to include ties.

## [Scenario|High] Users report the Orders screen freezes at month-end when the finance job runs. How do you investigate and fix?

Likely blocking: the finance job holds long locks (large UPDATEs, SERIALIZABLE, or lock escalation) while the screen's SELECTs wait. Investigate with `sp_WhoIsActive`/`sys.dm_exec_requests` (blocking_session_id, wait types like LCK_M_S) during the window and the job's plans. Fixes: enable **READ COMMITTED SNAPSHOT** so readers don't block on writers, batch the job's updates into small transactions, add indexes so it locks fewer rows, schedule heavy parts off-hours, or read reports from a readable secondary/replica.

## [Scenario|Medium] How would you design tables for an e-commerce order system?

Customers(CustomerId PK, Name, Email UNIQUE), Addresses(AddressId, CustomerId FK, ...), Products(ProductId PK, Sku UNIQUE, Name, Price, CategoryId FK), Categories(self-referencing ParentId), Orders(OrderId PK, CustomerId FK, OrderDate, Status, ShippingAddressId FK, Total), OrderItems(OrderId FK, ProductId FK, Qty, UnitPrice: copy the price at order time; PK (OrderId, ProductId) or surrogate), Payments(PaymentId, OrderId FK, Amount, Method, Status, ProviderRef UNIQUE), Inventory(ProductId, WarehouseId, Qty, RowVersion). Indexes on FKs and common filters (Orders(CustomerId, OrderDate DESC)), CHECK constraints (Qty > 0), rowversion for concurrency, audit columns.

## [Scenario|Medium] You must load 50 million rows into a table that is queried 24/7. How do you avoid downtime?

Load into a **staging table** with the same structure (bulk insert, minimal logging, no indexes during load, then build indexes), validate, then partition switch it into the main partitioned table (metadata-only, near-instant) or swap via `sp_rename` inside a short transaction. Alternatively insert in small batches with throttling during low traffic. Use RCSI so readers aren't blocked, and keep statistics updated afterwards.

## [Beginner|High] What are the ACID properties of a transaction?

Atomicity: all statements in a transaction succeed or none do (rollback on failure). Consistency, a transaction moves the database from one valid state to another, respecting constraints, keys and rules. Isolation, concurrent transactions don't see each other's uncommitted work, controlled by isolation levels and locks/row versions. Durability, once committed, changes survive crashes because the log is hardened to disk (write-ahead logging). Example: a money transfer debits one account and credits another inside one transaction so it can never half-complete.
