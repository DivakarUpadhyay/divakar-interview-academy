---
title: Functions: scalar, inline TVF, multi-statement TVF
slug: functions-scalar-inline-tvf-multi-statement-tvf
grade: Intermediate
priority: High
---

```sql
-- Scalar function
CREATE OR ALTER FUNCTION dbo.fn_TaxAmount (@Amount DECIMAL(12,2)) RETURNS DECIMAL(12,2)
AS BEGIN RETURN @Amount * 0.18; END;

-- Inline table-valued function (best performing: expanded like a view)
CREATE OR ALTER FUNCTION dbo.fn_OrdersByCustomer (@CustomerId INT) RETURNS TABLE
AS RETURN (SELECT OrderId, OrderDate, Total FROM dbo.Orders WHERE CustomerId = @CustomerId);

SELECT * FROM dbo.fn_OrdersByCustomer(42);
SELECT c.Name, o.* FROM Customers c CROSS APPLY dbo.fn_OrdersByCustomer(c.CustomerId) o;
```

| | Stored procedure | Function |
|---|---|---|
| Returns | 0..n result sets, OUTPUT params, INT return code | Scalar or table (exactly one) |
| Use in SELECT/WHERE/JOIN | No | Yes |
| Modify data (INSERT/UPDATE) | Yes | No (no side effects) |
| TRY...CATCH, transactions | Yes | No |
| Call | `EXEC` | Inside queries |
| Can call | Functions and procs | Only functions |

Scalar UDFs were notorious for row-by-row execution; SQL Server 2019 can **inline** many of them.

### How it works

An **inline table-valued function** is a single `SELECT` with parameters. SQL Server pastes it into the calling query like a view, so the optimizer can use indexes and good row estimates. A **multi-statement TVF** fills a table variable step by step and hands it back; the optimizer can't see inside, so it guesses a fixed, small row count (SQL Server 2017+ can sometimes correct this with interleaved execution). A **scalar function** returns one value; before SQL Server 2019 it ran once per row and blocked parallel plans, and 2019+ can inline many simple ones.

### Common mistakes

- Calling a scalar function on a column in `WHERE` (`WHERE dbo.fn_Clean(Email) = @e`). It runs for every row and can't use an index.
- Writing a multi-statement TVF when a single `SELECT` would do. Convert it to an inline TVF.
- Hiding a query against a large table inside a scalar function used in a `SELECT` list, so a 10,000-row report runs 10,000 extra queries.
- Expecting functions to change data. They can't run `INSERT`/`UPDATE` on tables; use a procedure.

### Real-world example

A report took 40 seconds because every row called `dbo.fn_GetCustomerTier(CustomerId)`, a scalar function that queried the orders table. Rewriting it as an inline TVF and using `CROSS APPLY` let SQL Server calculate all tiers in one set-based pass, and the report ran in under a second.

### Try it yourself

1. Write a scalar function and an inline TVF that return the same tax amount, use each on 100,000 rows and compare times.
2. Convert a multi-statement TVF into an inline one.
3. Use `CROSS APPLY` with an inline TVF to get each customer's latest order.
