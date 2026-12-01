---
title: Subqueries, EXISTS, CTEs and recursive CTEs
slug: subqueries-exists-ctes-and-recursive-ctes
grade: Intermediate
priority: High
---

```sql
-- Scalar subquery
SELECT FullName, Salary FROM Employees WHERE Salary > (SELECT AVG(Salary) FROM Employees);

-- Correlated subquery: earn more than their department average
SELECT e.FullName FROM Employees e
WHERE e.Salary > (SELECT AVG(x.Salary) FROM Employees x WHERE x.DeptId = e.DeptId);

-- EXISTS / NOT EXISTS (NULL-safe, stops at first match)
SELECT c.Name FROM Customers c WHERE NOT EXISTS (SELECT 1 FROM Orders o WHERE o.CustomerId = c.CustomerId);

-- CTE
WITH DeptPay AS (
    SELECT DeptId, SUM(Salary) AS Payroll FROM Employees GROUP BY DeptId
)
SELECT d.DeptName, p.Payroll FROM DeptPay p JOIN Departments d ON d.DeptId = p.DeptId;

-- Recursive CTE: org hierarchy
WITH Org AS (
    SELECT EmpId, FullName, ManagerId, 0 AS Lvl FROM Employees WHERE ManagerId IS NULL     -- anchor
    UNION ALL
    SELECT e.EmpId, e.FullName, e.ManagerId, o.Lvl + 1                                     -- recursive member
    FROM Employees e JOIN Org o ON e.ManagerId = o.EmpId
)
SELECT * FROM Org ORDER BY Lvl
OPTION (MAXRECURSION 100);     -- default limit is 100; 0 = unlimited
```

`NOT IN` with a subquery that returns any NULL returns **no rows**: prefer `NOT EXISTS`.

### How it works

A subquery is a query inside another query. A *correlated* subquery refers to the outer row, so logically it runs once per outer row, although the optimizer often rewrites it as a join. `EXISTS` only asks "is there at least one row?", so it can stop at the first match and it treats `NULL`s safely.

A CTE (`WITH name AS (...)`) is a named subquery that makes long queries readable. It is **not** a temporary table: SQL Server inlines it, and if you reference it twice it is usually evaluated twice. A recursive CTE has an anchor query and a recursive part that joins back to the CTE until no new rows come out, which is how you walk trees like org charts and category hierarchies.

### Common mistakes

- `NOT IN (SELECT ManagerId FROM Employees)` when that column contains a `NULL`. The result is empty. Use `NOT EXISTS`.
- Expecting a CTE referenced several times to run once. If it is expensive, put the result in a `#temp` table.
- A recursive CTE over data with a cycle (A manages B, B manages A), which runs until `MAXRECURSION` stops it with an error. Track the path or the level.
- Writing a correlated subquery in `SELECT` for every column you need, instead of one join.

### Real-world example

A product catalogue stores categories as `CategoryId, ParentId`. The "breadcrumb" for a product page (Electronics > Computers > Laptops) and the "all products in Computers, including subcategories" query are both recursive CTEs. With an index on `ParentId` they run in milliseconds for a tree of a few thousand categories.

### Try it yourself

1. Find customers who have never ordered, once with `NOT IN` and once with `NOT EXISTS`. Then insert an order with a `NULL` `CustomerId` and compare again.
2. Write a recursive CTE that prints each employee with their full management chain as text.
3. Rewrite a nested subquery from your own work as a CTE and check that the plan is the same.
