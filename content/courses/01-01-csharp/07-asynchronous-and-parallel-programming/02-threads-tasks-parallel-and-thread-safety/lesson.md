---
title: Threads, Tasks, Parallel and thread safety
slug: threads-tasks-parallel-and-thread-safety
grade: Intermediate
priority: High
---

| Tool | Use for |
|---|---|
| `Thread` | Rarely directly; dedicated long-running thread |
| `Task.Run` | Push CPU-bound work to the thread pool |
| `Parallel.For/ForEach/ForEachAsync` | Data parallelism over collections |
| PLINQ `.AsParallel()` | Parallel LINQ queries |
| `Channel<T>` | Producer/consumer pipelines |

```csharp
private readonly Lock _gate = new();      // C# 13 / .NET 9 (use 'object' on older versions)
private int _count;
public void Increment() { lock (_gate) { _count++; } }

Interlocked.Increment(ref _hits);         // lock-free atomic counter
var cache = new ConcurrentDictionary<string, User>();
var user = cache.GetOrAdd(id, LoadUser);

using var sem = new SemaphoreSlim(3);     // at most 3 concurrent operations
await sem.WaitAsync();
try { await CallApiAsync(); } finally { sem.Release(); }
```

**Race condition:** two threads read-modify-write shared state without synchronisation. Deadlock: two threads each hold a lock the other needs, avoid by always taking locks in the same order and keeping lock scopes small. You cannot `await` inside a `lock` block: use `SemaphoreSlim`.

### How it works

The **thread pool** keeps a set of worker threads and hands them work items. `Task.Run`, `Parallel.ForEach` and the continuations after `await` all run there. Creating threads is expensive, so the pool grows slowly when all its threads are busy; if your code blocks threads (sleeping, `.Result`, synchronous I/O), new requests wait in a queue even though the CPU is idle. That is thread-pool starvation.

When two threads touch the same data, you need synchronisation. `lock` lets only one thread at a time into a block; `Interlocked` does single operations (increment, swap) atomically without a lock; concurrent collections handle the locking inside.

### Common mistakes

- Using `Parallel.ForEach` for I/O such as HTTP calls. It blocks pool threads. Use `Parallel.ForEachAsync` with `MaxDegreeOfParallelism`, or `Task.WhenAll` with a `SemaphoreSlim`.
- `lock (this)` or locking on a string. Other code can take the same lock. Lock on a private object.
- Thinking `ConcurrentDictionary.GetOrAdd(key, factory)` runs the factory only once. Under a race it can run more than once; wrap the value in `Lazy<T>` if that matters.
- Starting threads with `new Thread` for short jobs. Use tasks.

### Real-world example

A job had to resize 50,000 product images stored in cloud storage. The first version ran them one by one (hours). `Parallel.ForEachAsync` with `MaxDegreeOfParallelism = 16` finished in minutes without overloading the storage account, and an `Interlocked` counter reported progress safely from all workers.

### Try it yourself

1. Increment a shared `int` from 10 tasks 100,000 times each without a lock, then with `Interlocked.Increment`, and compare the totals.
2. Download 20 URLs with at most 4 at a time using `Parallel.ForEachAsync`.
3. Write a producer/consumer with `Channel<T>`: one task writes numbers, two tasks read and print them.
