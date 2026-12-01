---
title: Transactions, isolation levels and locking
slug: transactions-isolation-levels-and-locking
grade: Advanced
priority: High
---

ACID: **Atomicity** (all or nothing), Consistency (constraints hold), Isolation (concurrent transactions don't interfere), Durability (committed = survives crashes).

| Isolation level | Dirty read | Non-repeatable read | Phantom | Notes |
|---|---|---|---|---|
| READ UNCOMMITTED (`NOLOCK`) | ✓ | ✓ | ✓ | Can read uncommitted, even skip/duplicate rows |
| **READ COMMITTED** (default) | ✗ | ✓ | ✓ | Shared locks released after each read |
| REPEATABLE READ | ✗ | ✗ | ✓ | Holds shared locks till end of transaction |
| SERIALIZABLE | ✗ | ✗ | ✗ | Range locks; most blocking |
| SNAPSHOT | ✗ | ✗ | ✗ | Row versions in tempdb; readers don't block writers; update conflicts detected |
| READ COMMITTED SNAPSHOT (RCSI) | ✗ | ✓ | ✓ | Database option; statement-level versioning: default in Azure SQL Database |

Lock modes: **Shared (S)**, Exclusive (X), Update (U), Intent (IS/IX), schema locks. Granularity: row → page → table (lock escalation at ~5,000 locks).

**Blocking** = one session waits for another's lock. Deadlock = two sessions wait on each other; SQL Server kills one (the victim, error 1205). Reduce deadlocks: access objects in the same order, keep transactions short, add proper indexes (fewer locks), use RCSI/SNAPSHOT, and retry on 1205.

### How it works

Under the default READ COMMITTED level, readers take shared locks and writers take exclusive locks, so a long update blocks the reports that read the same rows, and the other way round. Row versioning changes that. With **RCSI** turned on, a reader gets the last committed version of a row from the version store in tempdb instead of waiting, so readers and writers stop blocking each other. Writers still block other writers.

A deadlock happens when two sessions each hold a lock the other needs. SQL Server's deadlock monitor checks every few seconds, picks the cheaper session as the victim and rolls it back with [error 1205](/errors/sql-server-transaction-was-deadlocked-1205).

### Common mistakes

- `WITH (NOLOCK)` everywhere to "fix" blocking. It can return rows twice, skip rows and show data that is later rolled back. RCSI is the safe fix.
- Long transactions that wait for user input or HTTP calls while holding locks.
- Updating tables in a different order in different procedures (A then B here, B then A there), which is the classic deadlock recipe.
- Not retrying on 1205. Deadlocks can be made rare, but not impossible, so the app should retry the transaction once or twice.

### Real-world example

An order system's reports blocked checkout every morning at 9 when finance ran them. Turning on `READ_COMMITTED_SNAPSHOT` let the reports read committed versions without shared locks, and checkout stopped waiting. The cost was more tempdb usage, which the team watched for a week before calling it done.

```sql
ALTER DATABASE Shop SET READ_COMMITTED_SNAPSHOT ON WITH ROLLBACK IMMEDIATE;
```

### Try it yourself

1. In two SSMS windows, start a transaction that updates a row in one, then `SELECT` it in the other and watch it wait.
2. Turn on RCSI on a test database and repeat: the `SELECT` now returns the old value immediately.
3. Create a deadlock with two sessions updating two tables in opposite order, and read the deadlock graph from the `system_health` session.
