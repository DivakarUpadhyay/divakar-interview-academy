---
title: Window functions
slug: window-functions
grade: Intermediate
priority: High
---

```sql
SELECT FullName, DeptId, Salary,
    ROW_NUMBER() OVER (PARTITION BY DeptId ORDER BY Salary DESC)  AS RowNum,     -- 1,2,3,4
    RANK()       OVER (PARTITION BY DeptId ORDER BY Salary DESC)  AS Rnk,        -- 1,2,2,4
    DENSE_RANK() OVER (PARTITION BY DeptId ORDER BY Salary DESC)  AS DenseRnk,   -- 1,2,2,3
    NTILE(4)     OVER (ORDER BY Salary)                            AS Quartile,
    SUM(Salary)  OVER (PARTITION BY DeptId)                        AS DeptPayroll,
    Salary * 100.0 / SUM(Salary) OVER (PARTITION BY DeptId)        AS PctOfDept,
    LAG(Salary)  OVER (ORDER BY HireDate)                          AS PrevSalary,
    LEAD(Salary) OVER (ORDER BY HireDate)                          AS NextSalary,
    SUM(Salary)  OVER (ORDER BY HireDate ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS RunningTotal,
    AVG(Salary)  OVER (ORDER BY HireDate ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)         AS MovingAvg3,
    FIRST_VALUE(FullName) OVER (PARTITION BY DeptId ORDER BY Salary DESC)                  AS TopEarner
FROM Employees;
```

Window functions keep every row (unlike `GROUP BY`). They are evaluated in the `SELECT` phase, so filter on them with a CTE/subquery:

```sql
WITH r AS (SELECT *, DENSE_RANK() OVER (PARTITION BY DeptId ORDER BY Salary DESC) AS dr FROM Employees)
SELECT * FROM r WHERE dr = 1;     -- top earner(s) per department
```

### How it works

A window function calculates a value across a set of rows related to the current row, without collapsing them like `GROUP BY` does. `PARTITION BY` splits rows into groups, `ORDER BY` sets the order inside each group, and the frame (`ROWS BETWEEN ...`) says which rows around the current one to include. SQL Server usually sorts the data once by the partition and order columns and then streams through it, which is why an index on `(DeptId, Salary)` can make these queries much faster.

### Common mistakes

- Leaving out the frame on running totals. With `ORDER BY` and no frame, the default is `RANGE UNBOUNDED PRECEDING`, which treats ties as one step and is slower. Write `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`.
- `LAST_VALUE(...)` returning the current row instead of the last one, for the same reason. Use `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`, or `FIRST_VALUE` with the order reversed.
- Trying `WHERE ROW_NUMBER() OVER (...) = 1`. Window functions aren't allowed in `WHERE`; wrap the query in a CTE.
- Using `ROW_NUMBER` for "top earner" when ties should all count. Use `RANK` or `DENSE_RANK`.

### Real-world example

Removing duplicate customer rows imported twice is a classic: number each email's rows with `ROW_NUMBER() OVER (PARTITION BY Email ORDER BY CreatedAt)` and delete everything with a number above 1. The same idea gives "latest status per order", "month-over-month growth" with `LAG`, and "7-day moving average" charts.

```sql
WITH d AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY Email ORDER BY CreatedAt) AS rn FROM dbo.Customers)
DELETE FROM d WHERE rn > 1;
```

### Try it yourself

1. Show each employee's salary and the difference from their department's average.
2. Compute a running total of daily sales and a 7-day moving average.
3. Find the second-highest salary in each department, handling ties correctly.
