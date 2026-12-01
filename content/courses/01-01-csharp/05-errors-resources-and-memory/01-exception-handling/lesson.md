---
title: Exception handling
slug: exception-handling
grade: Basic
priority: High
---

```csharp
try
{
    var text = File.ReadAllText(path);
}
catch (FileNotFoundException ex) when (path.EndsWith(".cfg"))   // exception filter
{
    logger.LogWarning(ex, "Config missing");
}
catch (IOException ex)
{
    throw new ConfigException("Could not read config", ex);      // wrap, keep inner exception
}
finally
{
    // always runs (cleanup)
}
```

- `throw;` rethrows and **keeps the original stack trace**; `throw ex;` resets it: avoid.
- Catch specific exceptions first, general ones last.
- Don't use exceptions for normal control flow; use `TryParse`-style APIs.
- Custom exception: derive from `Exception`, provide the standard constructors (next lesson).

### How it works

When code throws, the runtime looks up the call stack for the nearest `catch` whose type (and `when` filter) matches. Every `finally` block on the way is run as the stack unwinds. If nothing matches, the app crashes (or, in ASP.NET Core, the exception middleware turns it into a 500). Throwing is relatively slow because the runtime captures the stack trace, which is one more reason not to use exceptions for normal outcomes like "user not found".

Exception filters (`when`) are checked *before* the stack unwinds, so a filter that returns `false` leaves the original stack intact for a crash dump or a later handler.

### Common mistakes

- `catch (Exception) { }` that swallows everything. The bug is now invisible and data may be half-saved.
- `throw ex;` instead of `throw;`, which loses where the error really happened.
- Catching exceptions only to log and rethrow at every layer, so one error appears ten times in the logs.
- Catching an exception you can't do anything about. Only catch where you can recover, add context, or translate it.

### Real-world example

A payment service catches `HttpRequestException` from the bank API only around that one call, retries twice, then throws a `PaymentUnavailableException` with the original as `InnerException`. Everything else bubbles up to the global handler, which logs it once and returns a 500 with a trace id. The support team can find the real bank error from that id.

### Try it yourself

1. Write code that reads a file and handles "file missing" and "no permission" differently.
2. Compare the stack traces printed after `throw;` and `throw ex;`.
3. Use an exception filter to catch `SqlException` only when `ex.Number == 1205` (deadlock) and retry.
