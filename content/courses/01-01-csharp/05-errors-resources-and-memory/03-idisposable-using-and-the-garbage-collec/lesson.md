---
title: IDisposable, using and the garbage collector
slug: idisposable-using-and-the-garbage-collector
grade: Intermediate
priority: High
---

The **GC** frees managed memory automatically. It is generational: Gen 0 (new, collected often), Gen 1 (buffer), Gen 2 (long-lived). Objects ≥ 85,000 bytes go to the Large Object Heap.

Unmanaged resources (file handles, sockets, DB connections) must be released deterministically with `IDisposable`:

```csharp
using (var conn = new SqlConnection(cs))      // classic using block
{
    conn.Open();
}
using var file = File.OpenRead("data.csv");   // using declaration (C# 8): disposed at end of scope
await using var stream = new FileStream(...);  // IAsyncDisposable

public sealed class Wrapper : IDisposable
{
    private readonly SafeHandle _handle;
    private bool _disposed;
    public void Dispose()
    {
        if (_disposed) return;
        _handle.Dispose();
        _disposed = true;
    }
}
```

- **Finalizer** (`~ClassName()`) runs on the finaliser thread at an unknown time; only needed when you own a raw unmanaged handle. Call `GC.SuppressFinalize(this)` in `Dispose` when a finaliser exists.
- Calling `GC.Collect()` manually is almost always wrong.

### How it works

The garbage collector only knows about **memory**. It finds objects that nothing references any more and reclaims them, at a time it chooses. Most objects die young, so the GC checks Gen 0 often and cheaply, and promotes survivors to Gen 1 and Gen 2, which it checks less often. ASP.NET Core apps use Server GC by default, with a heap per CPU core for throughput.

Things like database connections, file handles and sockets are not just memory: there's a limited number of them, and they must be released *now*, not "eventually". `Dispose()` is where an object releases them, and `using` guarantees `Dispose()` runs even if an exception is thrown.

### Common mistakes

- Forgetting `using` on `SqlConnection`, `FileStream` or `StreamWriter`. Connections leak until the pool runs out and requests start timing out.
- Disposing something you don't own, like a `DbContext` or `HttpClient` that dependency injection gave you. The container disposes it.
- Thinking .NET can't leak memory. Objects kept alive by static lists, event subscriptions or caches without limits are never collected.
- Calling `GC.Collect()` to "fix" memory. Find what is holding references instead, with dotnet-counters, dotnet-gcdump or a memory profiler.

### Real-world example

An API started failing every afternoon with "Timeout expired. The timeout period elapsed prior to obtaining a connection from the pool". One repository method opened a `SqlConnection` without `using` on an error path. Each failed request leaked one connection until all 100 in the pool were gone. Adding `using` fixed it, and the incident note became "every IDisposable gets a using".

### Try it yourself

1. Write a class that opens a file in its constructor and implements `IDisposable` correctly.
2. Run `dotnet-counters monitor -n <your app>` and watch GC counts and heap size while you call an endpoint in a loop.
3. Create a static `List<byte[]>` that grows on every request and watch memory climb, then fix it.
