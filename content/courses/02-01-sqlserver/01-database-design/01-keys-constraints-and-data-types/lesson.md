---
title: Keys, constraints and data types
slug: keys-constraints-and-data-types
grade: Basic
priority: High
---

```sql
CREATE TABLE dbo.Departments (
    DeptId    INT IDENTITY(1,1) CONSTRAINT PK_Departments PRIMARY KEY,
    DeptName  NVARCHAR(100) NOT NULL CONSTRAINT UQ_Departments_Name UNIQUE
);

CREATE TABLE dbo.Employees (
    EmpId      INT IDENTITY(1,1) PRIMARY KEY,             -- clustered by default
    FullName   NVARCHAR(150) NOT NULL,
    Email      VARCHAR(200) NOT NULL UNIQUE,
    DeptId     INT NULL REFERENCES dbo.Departments(DeptId),  -- foreign key
    ManagerId  INT NULL REFERENCES dbo.Employees(EmpId),     -- self-reference
    Salary     DECIMAL(12,2) NOT NULL CHECK (Salary > 0),
    HireDate   DATE NOT NULL DEFAULT (CAST(GETDATE() AS DATE)),
    IsActive   BIT NOT NULL DEFAULT 1,
    RowVer     ROWVERSION
);
```

| Key/constraint | Meaning |
|---|---|
| Primary key | Unique + NOT NULL; one per table; clustered index by default |
| Candidate key | Any column set that could be the PK |
| Alternate key | Candidate key not chosen as PK (enforce with UNIQUE) |
| Composite key | PK of several columns |
| Surrogate key | System-generated (IDENTITY, SEQUENCE, GUID) |
| Natural key | Business value (PAN, email) |
| Foreign key | References a PK/unique key; enforces referential integrity |
| UNIQUE | No duplicates (allows **one** NULL in SQL Server) |
| CHECK / DEFAULT / NOT NULL | Domain rules |

Types: `INT/BIGINT`, `DECIMAL(p,s)` for money (avoid `FLOAT`), `VARCHAR` (1 byte/char, non-Unicode) vs `NVARCHAR` (Unicode), `DATE`, `DATETIME2` (prefer over `DATETIME`), `DATETIMEOFFSET`, `BIT`, `UNIQUEIDENTIFIER`, `VARBINARY(MAX)`.

### How it works

Constraints are rules the database itself enforces, no matter which app, script or person writes the data. A primary key builds a unique index, so SQL Server can find a row by its key instantly and refuse duplicates (error [2627](/errors/sql-server-violation-of-primary-key-constraint-2627)). A foreign key checks every insert and update against the parent table, so an order can't point to a customer that doesn't exist (error [547](/errors/sql-server-insert-statement-conflicted-with-foreign-key-547)). CHECK and NOT NULL stop bad values at the door, which is much cheaper than cleaning them up later.

Data types matter for more than correctness. A smaller type means more rows per 8 KB page, so fewer reads. And comparing columns and parameters of different types forces a conversion that can stop an index from being used.

### Common mistakes

- `FLOAT` for money. It stores binary fractions, so `0.1 + 0.2` isn't exactly `0.3`. Use `DECIMAL(19,4)` or similar.
- `NVARCHAR(MAX)` for every text column "to be safe". Big types can't be index keys and cost memory in query plans. Size columns for real data (and expect [truncation errors](/errors/sql-server-string-or-binary-data-would-be-truncated) when the data is longer).
- A random `UNIQUEIDENTIFIER` (`NEWID()`) as the clustered key. Inserts land on random pages, causing page splits and fragmentation. Use `INT`/`BIGINT IDENTITY` or `NEWSEQUENTIALID()`.
- Skipping foreign keys "for speed". Orphan rows appear within months, and reports quietly stop adding up.

### Real-world example

An HR system started without a unique constraint on `Email`. A double-click on "Save" created two employee rows, and payroll paid one person twice. Adding `UNIQUE (Email)` after cleaning up the duplicates made the second insert fail with a clear error that the app turned into "This email is already registered".

### Try it yourself

1. Create `Departments` and `Employees` as above, then try to insert an employee with a `DeptId` that doesn't exist and read the error.
2. Insert two rows with the same email and see the unique constraint stop the second.
3. Compare `SELECT 0.1E0 + 0.2E0` (float) with `SELECT CAST(0.1 AS DECIMAL(10,2)) + 0.2`.
