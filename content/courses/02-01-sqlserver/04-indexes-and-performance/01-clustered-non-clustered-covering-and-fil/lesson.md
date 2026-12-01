---
title: Clustered, non-clustered, covering and filtered indexes
slug: clustered-non-clustered-covering-and-filtered-indexes
grade: Intermediate
priority: High
---

- **Clustered index**: defines the physical order of rows (the table *is* the B-tree leaf level). One per table. Default on the PK. Best on narrow, unique, ever-increasing keys (INT IDENTITY).
- **Non-clustered index**: separate B-tree with key columns + a row locator (clustered key, or RID for heaps). Up to 999 per table.
- **Covering index**: contains all columns a query needs (keys + `INCLUDE` columns) → no key lookups.
- **Filtered index**: index on a subset (`WHERE IsActive = 1`).
- **Unique index**, composite index (column order matters: equality columns first, then range/sort), columnstore (analytics, compression), full-text, XML/spatial.
- **Heap**: table without a clustered index.

```sql
CREATE NONCLUSTERED INDEX IX_Orders_Customer_Date
ON dbo.Orders (CustomerId, OrderDate DESC)
INCLUDE (Total, Status)
WHERE IsDeleted = 0;

CREATE CLUSTERED COLUMNSTORE INDEX CCI_FactSales ON dbo.FactSales;
```

Costs: indexes speed reads but slow INSERT/UPDATE/DELETE and use storage. Find missing/unused ones with `sys.dm_db_missing_index_details` and `sys.dm_db_index_usage_stats` (validate suggestions: don't blindly create).

### How it works

An index is a B-tree: a sorted structure where SQL Server can go from the root to the right leaf page in three or four reads, even for millions of rows. The **clustered** index's leaf pages *are* the table rows, sorted by the clustered key. A **non-clustered** index is a separate, smaller B-tree sorted by its own key, and each leaf entry points back to the row through the clustered key. If the query needs columns that aren't in the non-clustered index, SQL Server does a **key lookup** into the clustered index for every row. `INCLUDE` columns avoid that.

Column order in a composite index works like a phone book sorted by last name, then first name: great for "last name = X", useless for "first name = Y" on its own.

### Common mistakes

- Creating every index the "missing index" hints suggest. They overlap, slow down writes and fill the disk. Combine them into a few well-chosen indexes.
- Composite index in the wrong order: `(OrderDate, CustomerId)` can't serve `WHERE CustomerId = @c` efficiently.
- No index on foreign key columns, so joins and deletes on the parent scan the child table.
- A wide clustered key (several columns, or a long string). Every non-clustered index stores it, so they all get bigger.

### Real-world example

The customer "My orders" page ran `WHERE CustomerId = @c ORDER BY OrderDate DESC` and took 2 seconds on 20 million orders. The plan showed a clustered index scan. Adding `IX_Orders_Customer_Date (CustomerId, OrderDate DESC) INCLUDE (Total, Status)` turned it into a seek with no lookups, and the page loaded in about 5 ms.

### Try it yourself

1. Create a table with 1 million rows, run a filtered query with `SET STATISTICS IO ON`, add an index and compare logical reads.
2. Run a query that causes a key lookup, then add `INCLUDE` columns and check the plan again.
3. List unused indexes with `sys.dm_db_index_usage_stats` on a test database.
