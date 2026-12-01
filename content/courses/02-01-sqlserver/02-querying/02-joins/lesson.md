---
title: Joins
slug: joins
grade: Basic
priority: High
---

```sql
-- INNER: matching rows only
SELECT e.FullName, d.DeptName FROM Employees e INNER JOIN Departments d ON d.DeptId = e.DeptId;

-- LEFT: all employees, department if any
SELECT e.FullName, d.DeptName FROM Employees e LEFT JOIN Departments d ON d.DeptId = e.DeptId;

-- Anti-join: departments with no employees
SELECT d.DeptName FROM Departments d LEFT JOIN Employees e ON e.DeptId = d.DeptId WHERE e.EmpId IS NULL;

-- FULL OUTER: everything from both sides
SELECT * FROM A FULL OUTER JOIN B ON A.Id = B.Id;

-- SELF JOIN: employee and manager
SELECT e.FullName AS Employee, m.FullName AS Manager
FROM Employees e LEFT JOIN Employees m ON m.EmpId = e.ManagerId;

-- CROSS JOIN: every combination
SELECT s.Size, c.Color FROM Sizes s CROSS JOIN Colors c;

-- CROSS APPLY / OUTER APPLY: run a correlated table expression per row (top 3 orders per customer)
SELECT c.Name, o.OrderId, o.Total
FROM Customers c
CROSS APPLY (SELECT TOP (3) OrderId, Total FROM Orders WHERE CustomerId = c.CustomerId ORDER BY Total DESC) o;
```

Physical join algorithms the optimizer picks: **Nested Loops** (small outer input + indexed inner), Merge Join (both inputs sorted on the key), Hash Match (large unsorted inputs).

### How it works

A join combines rows from two tables where the `ON` condition is true. `INNER JOIN` keeps only matches. `LEFT JOIN` keeps every row from the left table and fills the right side with `NULL` where nothing matched. The optimizer then decides *how* to do it: nested loops for small inputs with an index on the inner side, merge join when both sides are already sorted, hash join for large unsorted inputs. You choose the meaning; SQL Server chooses the algorithm.

A join multiplies rows. If one customer has 3 orders and 4 addresses, joining all three tables gives 12 rows for that customer.

### Common mistakes

- Putting a condition on the right table of a `LEFT JOIN` in `WHERE`: `WHERE o.Status = 'Open'` removes the NULL rows and silently turns it into an inner join. Put it in the `ON` clause instead.
- Summing after joining two child tables, so totals come out multiplied (the "fan-out" bug). Aggregate each child in a subquery first.
- Joining on columns of different types (`INT` to `VARCHAR`), which forces conversions and kills index use.
- Missing an index on the foreign key column, so every join scans the child table.

### Real-world example

A sales report showed revenue three times higher than the finance system. It joined `Orders` to `OrderLines` *and* to `Payments`, then summed `OrderLines.Amount`. Orders paid in three instalments counted every line three times. Aggregating lines and payments separately per order, then joining the two results, matched finance exactly.

### Try it yourself

1. List all departments with their employee count, including departments with zero employees.
2. Reproduce the fan-out bug with three small tables, then fix it.
3. Use `CROSS APPLY` to return the two most recent orders for each customer.
