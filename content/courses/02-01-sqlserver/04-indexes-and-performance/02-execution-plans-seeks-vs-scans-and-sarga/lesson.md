---
title: Execution plans, seeks vs scans and SARGability
slug: execution-plans-seeks-vs-scans-and-sargability
grade: Intermediate
priority: High
---

- **Index Seek**: navigates the B-tree to matching rows (good for selective predicates).
- **Index/Table Scan**: reads everything (fine for small tables or returning most rows).
- **Key Lookup**: after a non-clustered seek, fetch extra columns from the clustered index; many lookups → add `INCLUDE` columns.
- **SARGable** (Search ARGument-able) predicates can use an index seek:

```sql
-- ❌ Non-SARGable: function or calculation on the column
WHERE YEAR(OrderDate) = 2026
WHERE LEFT(Name, 3) = 'Abc'
WHERE Salary * 1.1 > 100000
WHERE CONVERT(VARCHAR, Phone) = '98765'          -- implicit/explicit conversion of the column

-- ✅ SARGable
WHERE OrderDate >= '2026-01-01' AND OrderDate < '2027-01-01'
WHERE Name LIKE 'Abc%'                           -- leading wildcard '%abc' is NOT sargable
WHERE Salary > 100000 / 1.1
```

Read plans right-to-left, top-to-bottom; look at thick arrows, estimated vs actual rows (bad estimates → stale statistics or parameter sniffing), warnings (spills, implicit conversions), and the most expensive operators. `SET STATISTICS IO, TIME ON` shows logical reads and CPU time.

### How it works

The optimizer looks at your query, the indexes and the statistics, estimates how many rows each step will produce, and picks the cheapest plan it can find. An index seek is only possible when the predicate compares the **column itself** to a value. Wrap the column in a function or a calculation and SQL Server has to compute it for every row first, so it scans. Implicit conversions do the same thing quietly: comparing a `VARCHAR` column to an `NVARCHAR` parameter can convert the column on every row.

The gap between **estimated** and **actual** rows in a plan is the best clue you have. If SQL Server expected 1 row and got 500,000, it chose the plan for the wrong situation.

### Common mistakes

- `WHERE YEAR(OrderDate) = 2026` or `WHERE CAST(CreatedAt AS DATE) = @d` on big tables. Use a date range.
- Passing strings from C# as `NVARCHAR` (the default for `AddWithValue`) to `VARCHAR` columns. Set the parameter type and size explicitly.
- "Catch-all" queries like `WHERE (@Name IS NULL OR Name = @Name) AND (@City IS NULL OR City = @City)`. One cached plan can't be good for all combinations. Use dynamic SQL with parameters, or `OPTION (RECOMPILE)`.
- Reading only the estimated plan. Use the actual plan to see real row counts.

### Real-world example

A login lookup `WHERE Email = @email` scanned a 5-million-row table although `Email` had an index. The plan showed `CONVERT_IMPLICIT`: the column was `VARCHAR(200)` and the app sent `NVARCHAR(4000)`. Declaring the parameter as `SqlDbType.VarChar, 200` in the C# code turned it into a seek and cut CPU on the server noticeably.

### Try it yourself

1. Compare the plans and logical reads of `WHERE YEAR(OrderDate) = 2026` and the date-range version.
2. Reproduce an implicit conversion with an `NVARCHAR` parameter on a `VARCHAR` column and find the warning in the plan.
3. Take a slow query from your work, capture the actual plan, and find the step where estimated and actual rows differ the most.
