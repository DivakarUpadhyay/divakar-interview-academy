---
title: Error handling and transactions in T-SQL
slug: error-handling-and-transactions-in-t-sql
grade: Intermediate
priority: High
---

```sql
CREATE OR ALTER PROCEDURE dbo.usp_TransferFunds @From INT, @To INT, @Amount DECIMAL(12,2)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;                     -- any runtime error rolls back the whole transaction
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.Accounts SET Balance = Balance - @Amount WHERE AccountId = @From AND Balance >= @Amount;
            IF @@ROWCOUNT = 0 THROW 50001, 'Insufficient funds or account not found', 1;
            UPDATE dbo.Accounts SET Balance = Balance + @Amount WHERE AccountId = @To;
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        INSERT INTO dbo.ErrorLog (Number, Message, Proc, Line, LoggedAt)
        VALUES (ERROR_NUMBER(), ERROR_MESSAGE(), ERROR_PROCEDURE(), ERROR_LINE(), SYSUTCDATETIME());
        THROW;                             -- re-raise to the caller
    END CATCH
END;
```

`THROW` (2012+) re-raises with the original number and line; `RAISERROR` is older (supports severity and formatting). `@@ERROR` is legacy.

### How it works

A transaction groups statements so they all commit or all roll back. Without `SET XACT_ABORT ON`, many runtime errors only fail the *current statement*, and the transaction keeps going, so you can commit half a transfer. With it on, any runtime error rolls back the whole transaction. `TRY...CATCH` lets you log the error and clean up, and `THROW` sends the original error on to the caller.

`@@TRANCOUNT` counts open transactions. Nested `BEGIN TRAN` statements only increase the counter: an inner `COMMIT` commits nothing, and any `ROLLBACK` rolls back everything.

### Common mistakes

- No `XACT_ABORT`, and the client times out. The client gives up, but the transaction stays open, holding locks until the connection is reused or closed. `XACT_ABORT ON` rolls it back.
- Catching the error and not re-throwing it, so the app thinks the call succeeded.
- `ROLLBACK` in the `CATCH` block without checking `@@TRANCOUNT > 0`, which throws a second error.
- Keeping a transaction open while the app does slow work (an HTTP call, sending email). Locks are held the whole time.

### Real-world example

An order API had random [timeouts](/errors/sqlclient-execution-timeout-expired) and then long blocking chains. One procedure hit a constraint error halfway, the app timed out, and the open transaction kept its locks. Adding `SET XACT_ABORT ON` and the `TRY...CATCH` pattern above made every failure roll back cleanly, and the blocking disappeared.

### Try it yourself

1. Write a transfer procedure without `XACT_ABORT`, force an error on the second `UPDATE`, and check whether the first one committed.
2. Add `XACT_ABORT ON` and `TRY...CATCH` and repeat the test.
3. Run `BEGIN TRAN; BEGIN TRAN; SELECT @@TRANCOUNT; ROLLBACK; SELECT @@TRANCOUNT;` and explain the results.
