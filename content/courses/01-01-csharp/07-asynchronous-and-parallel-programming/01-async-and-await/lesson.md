---
title: async and await
slug: async-and-await
grade: Intermediate
priority: High
---

`async`/`await` lets a method **wait for I/O without blocking a thread**. The compiler rewrites the method into a state machine.

```csharp
public async Task<string> GetPageAsync(HttpClient http, string url, CancellationToken ct)
{
    var response = await http.GetAsync(url, ct);   // thread returns to pool while waiting
    response.EnsureSuccessStatusCode();
    return await response.Content.ReadAsStringAsync(ct);
}

// run independent calls concurrently
var t1 = GetPageAsync(http, "https://a.example", ct);
var t2 = GetPageAsync(http, "https://b.example", ct);
string[] pages = await Task.WhenAll(t1, t2);
```

Rules:

- Return `Task`/`Task<T>` (or `ValueTask<T>` for hot paths that often complete synchronously). `async void` only for event handlers.
- **Don't block** on async code with `.Result` or `.Wait()`: it can deadlock in UI/old ASP.NET contexts and wastes threads.
- Pass `CancellationToken` through.
- In library code, `ConfigureAwait(false)` avoids capturing the synchronisation context (ASP.NET Core has none).

> **Interview tip:** async is about scalability, not speed. One request doesn't get faster; the server handles more concurrent requests because threads aren't blocked waiting on I/O.

### How it works

When execution reaches an `await` on a task that isn't finished yet, the method saves its local variables in a state machine, registers "continue from here" with the task, and **returns** to its caller. The thread goes back to the pool to serve other work. When the I/O completes (the database answers, the HTTP response arrives), a thread-pool thread picks up the state machine and runs the rest of the method. No thread sits waiting during the I/O, which is why one server can handle thousands of concurrent requests.

`async` spreads: once a method awaits, its caller should await it too, all the way up to the controller or `Main`. This is called "async all the way".

### Common mistakes

- `.Result` or `.Wait()` on a task. In ASP.NET Core it blocks a thread for the whole call and, under load, causes thread-pool starvation; in UI apps it can deadlock.
- `async void` methods. Their exceptions can't be caught by the caller and can crash the process.
- Running several EF Core queries with `Task.WhenAll` on one `DbContext`, which throws ["A second operation was started on this context"](/errors/efcore-second-operation-started-on-this-context).
- Wrapping synchronous code in `Task.Run` inside ASP.NET Core to "make it async". It only moves the work to another thread.

### Real-world example

A dashboard endpoint called three slow services one after the other: 300 + 400 + 500 ms = 1.2 seconds. Starting all three tasks first and then `await Task.WhenAll(...)` made the endpoint take about 500 ms, the time of the slowest call. Under load the server also needed fewer threads, because none of them were blocked waiting.

### Try it yourself

1. Call two URLs one after another and then with `Task.WhenAll`, timing both versions.
2. Add a `CancellationToken` to an endpoint, pass it to an `HttpClient` call, and cancel the request from the browser.
3. Find any `.Result` or `.Wait()` in your project and change it to `await`.
