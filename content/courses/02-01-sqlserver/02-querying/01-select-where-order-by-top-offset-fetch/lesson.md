---
title: SELECT, WHERE, ORDER BY, TOP, OFFSET-FETCH
slug: select-where-order-by-top-offset-fetch
grade: Basic
priority: High
---

```sql
SELECT TOP (10) e.EmpId, e.FullName, e.Salary
FROM dbo.Employees AS e
WHERE e.IsActive = 1
  AND e.HireDate >= '2024-01-01'
  AND e.FullName LIKE N'A%'
  AND e.DeptId IN (1, 2, 3)
  AND e.Salary BETWEEN 50000 AND 150000
ORDER BY e.Salary DESC;

-- Paging (SQL Server 2012+)
SELECT EmpId, FullName FROM dbo.Employees
ORDER BY EmpId
OFFSET 20 ROWS FETCH NEXT 10 ROWS ONLY;

-- NULL handling
SELECT FullName, ISNULL(ManagerId, 0) AS Mgr, COALESCE(Email, 'n/a') AS Email
FROM dbo.Employees WHERE ManagerId IS NULL;    -- never "= NULL"
```

`ISNULL` (2 args, T-SQL, returns type of first arg) vs `COALESCE` (ANSI, any number of args, returns highest-precedence type).

### How it works

SQL is written `SELECT ... FROM ... WHERE ... ORDER BY`, but SQL Server processes it in a different logical order: **FROM** and joins, then **WHERE**, **GROUP BY**, **HAVING**, **SELECT**, **DISTINCT**, **ORDER BY**, and finally **TOP / OFFSET**. That order explains several rules that look strange at first: you can't use a `SELECT` alias in `WHERE` (it doesn't exist yet), but you can in `ORDER BY` (it does by then).

Without `ORDER BY`, SQL Server returns rows in whatever order is cheapest. It often looks sorted by the primary key, until a parallel plan or a new index changes it.

### Common mistakes

- `TOP (10)` without `ORDER BY`. You get *some* 10 rows, not the first 10 of anything.
- `WHERE Col = NULL`. It is never true; use `IS NULL`.
- `SELECT *` in application code. It reads columns you don't need, breaks covering indexes and changes shape when someone adds a column.
- Paging with `OFFSET` on a non-unique sort column, so rows repeat or go missing between pages. Add the key as a tie-breaker.

### Real-world example

A "latest 20 orders" widget used `SELECT TOP (20) * FROM Orders` and looked fine in testing. In production, after a new index was added, it started showing random old orders. Changing it to `SELECT TOP (20) OrderId, CustomerId, Total, CreatedAt ... ORDER BY CreatedAt DESC, OrderId DESC` fixed it for good.

### Try it yourself

1. Write a query that pages through active employees 10 at a time, sorted by name, with a tie-breaker.
2. Try using a `SELECT` alias in `WHERE`, read the error, then rewrite it with a CTE.
3. Find all employees with no manager, using `IS NULL`.
