---
title: Stored procedures
slug: stored-procedures
grade: Intermediate
priority: High
---

```sql
CREATE OR ALTER PROCEDURE dbo.usp_GetEmployeesByDept
    @DeptId INT,
    @MinSalary DECIMAL(12,2) = 0,          -- default
    @TotalCount INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;                        -- suppress "n rows affected" messages
    SELECT EmpId, FullName, Salary FROM dbo.Employees
    WHERE DeptId = @DeptId AND Salary >= @MinSalary
    ORDER BY Salary DESC;

    SELECT @TotalCount = @@ROWCOUNT;
    RETURN 0;                              -- return value: status code (INT only)
END;
GO

DECLARE @n INT;
EXEC dbo.usp_GetEmployeesByDept @DeptId = 1, @MinSalary = 50000, @TotalCount = @n OUTPUT;
SELECT @n;
```

Benefits: plan reuse, security (grant EXECUTE without table access), fewer round trips, encapsulated logic, protection against injection (when not building dynamic SQL inside). Dynamic SQL inside a proc must use `sp_executesql` with parameters.

### How it works

The first time a procedure runs, SQL Server compiles an execution plan for it and keeps it in the plan cache. Later calls reuse that plan, which saves compile time. The plan is built for the parameter values of that first call, which is usually good but sometimes causes [parameter sniffing](/courses/sqlserver/lessons/statistics-parameter-sniffing-and-query-store) problems. Permissions can be granted on the procedure only, so an app account can run `usp_PlaceOrder` without having `INSERT` rights on the tables.

### Common mistakes

- Naming procedures `sp_Something`. SQL Server checks the `master` database first for `sp_` names, which costs a lookup and can call the wrong procedure.
- Building dynamic SQL by concatenating parameters inside the procedure. That brings SQL injection back. Use `sp_executesql` with parameters.
- Putting all business logic in huge procedures with no tests, so nobody dares to change them.
- Forgetting `SET NOCOUNT ON`, which sends a "rows affected" message for every statement and confuses some clients.

### Real-world example

A banking app calls `usp_TransferFunds` with three parameters. The procedure checks the balance, moves the money and writes an audit row in one transaction, all inside the database, in one round trip. The app's database user can only `EXECUTE` procedures, so even if the app is compromised, an attacker can't run `DELETE FROM Accounts`.

### Try it yourself

1. Write `usp_GetOrdersByCustomer` with an optional date range and call it from C# with Dapper or ADO.NET.
2. Add an `OUTPUT` parameter that returns the total count.
3. Create a login that can only `EXECUTE` the procedure and confirm it can't `SELECT` from the table directly.
