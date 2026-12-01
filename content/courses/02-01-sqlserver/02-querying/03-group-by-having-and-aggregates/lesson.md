---
title: GROUP BY, HAVING and aggregates
slug: group-by-having-and-aggregates
grade: Basic
priority: High
---

```sql
SELECT d.DeptName,
       COUNT(*)          AS Headcount,
       AVG(e.Salary)     AS AvgSalary,
       MAX(e.Salary)     AS MaxSalary,
       SUM(e.Salary)     AS Payroll
FROM Employees e
JOIN Departments d ON d.DeptId = e.DeptId
WHERE e.IsActive = 1            -- filters rows BEFORE grouping
GROUP BY d.DeptName
HAVING COUNT(*) >= 3            -- filters groups AFTER grouping
ORDER BY Payroll DESC;

-- ROLLUP / CUBE / GROUPING SETS for subtotals
SELECT Region, Product, SUM(Amount) FROM Sales GROUP BY ROLLUP (Region, Product);

-- STRING_AGG (2017+)
SELECT DeptId, STRING_AGG(FullName, ', ') WITHIN GROUP (ORDER BY FullName) AS People FROM Employees GROUP BY DeptId;
```

`COUNT(*)` counts rows; `COUNT(col)` ignores NULLs; `COUNT(DISTINCT col)` counts unique non-null values.

### How it works

`GROUP BY` collapses rows that share the same values into one row per group, and aggregates (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) compute one value per group. `WHERE` runs before grouping and decides which rows go in; `HAVING` runs after and decides which groups come out. Every column in `SELECT` must either be in `GROUP BY` or inside an aggregate, because otherwise SQL Server wouldn't know which row's value to show.

Aggregates skip `NULL`s, except `COUNT(*)`, which counts rows. `AVG` of `(10, NULL, 20)` is 15, not 10.

### Common mistakes

- Filtering rows in `HAVING` instead of `WHERE` (`HAVING Status = 'Open'`). It works but groups everything first, which is slower and less clear.
- `COUNT(*)` after a `LEFT JOIN`, which counts 1 for parents with no children. Use `COUNT(child.Id)`.
- `AVG` on an `INT` column, which does integer math in some expressions. Cast to `DECIMAL` when you need fractions.
- Grouping by a formatted string (`FORMAT(OrderDate, 'yyyy-MM')`), which is slow on big tables. Group by `YEAR(OrderDate), MONTH(OrderDate)` or a date column.

### Real-world example

A monthly dashboard shows revenue, order count and average order value per region, with `HAVING SUM(Total) > 0` to hide empty regions. Using `GROUP BY ROLLUP (Region, Month)` adds subtotal and grand-total rows in the same query, so the report needs one round trip instead of three.

### Try it yourself

1. Show each department's headcount and average salary, only for departments with at least 3 people.
2. Count customers who have placed no orders, using `LEFT JOIN` and the right `COUNT`.
3. Use `STRING_AGG` to list each department's employee names in one row.
