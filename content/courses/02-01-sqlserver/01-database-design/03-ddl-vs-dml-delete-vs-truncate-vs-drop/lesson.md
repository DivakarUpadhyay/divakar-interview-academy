---
title: DDL vs DML; DELETE vs TRUNCATE vs DROP
slug: ddl-vs-dml-delete-vs-truncate-vs-drop
grade: Basic
priority: Medium
---

| | DELETE | TRUNCATE | DROP |
|---|---|---|---|
| Type | DML | DDL | DDL |
| Removes | Rows (with optional WHERE) | All rows | The whole table (structure + data) |
| Logging | Each row logged | Page deallocations logged (minimal) | Metadata |
| Triggers | Fires DELETE triggers | No | No |
| Identity | Not reset | Reset to seed | Gone |
| Rollback | Yes (in a transaction) | Yes, inside a transaction in SQL Server | Yes, inside a transaction |
| FK-referenced table | Allowed | **Not allowed** | Not allowed |
| Speed | Slower | Fast | Fast |

### How it works

`DELETE` removes rows one by one and writes each row to the transaction log, which is why it can fire triggers, respect a `WHERE` clause and be rolled back row-perfectly. On a big table that means a big log and many locks; SQL Server may escalate to a table lock and block everyone else. `TRUNCATE` doesn't touch rows at all: it deallocates the data pages and logs only that, so it is near-instant on any size. `DROP` removes the table definition itself, along with its indexes, constraints and permissions.

### Common mistakes

- Running `DELETE FROM Orders` without a `WHERE`. Always write the `WHERE` first, or run it as a `SELECT` before turning it into a `DELETE`.
- Deleting 50 million rows in one statement. The log grows by gigabytes and the table is locked for the whole time. Delete in batches.
- Using `TRUNCATE` on a table where the app depends on IDs continuing. It resets `IDENTITY` to the seed.
- Thinking `TRUNCATE` can't be rolled back. In SQL Server it can, if it runs inside an explicit transaction.

### Real-world example

A logging table had grown to 400 million rows. The nightly cleanup `DELETE FROM AppLog WHERE LoggedAt < DATEADD(DAY, -90, SYSUTCDATETIME())` ran for hours and filled the log disk. Rewriting it to delete in batches of 5,000 in a loop kept the log small and avoided lock escalation. Later the table was partitioned by month, so removing an old month became an instant metadata operation.

```sql
WHILE 1 = 1
BEGIN
    DELETE TOP (5000) FROM dbo.AppLog WHERE LoggedAt < DATEADD(DAY, -90, SYSUTCDATETIME());
    IF @@ROWCOUNT = 0 BREAK;
END;
```

### Try it yourself

1. Insert 10 rows into a table with `IDENTITY`, `DELETE` them, insert one more and check its id. Repeat with `TRUNCATE`.
2. Run `BEGIN TRAN; TRUNCATE TABLE t; ROLLBACK;` and check the rows are back.
3. Try to `TRUNCATE` a table referenced by a foreign key and read the error.
