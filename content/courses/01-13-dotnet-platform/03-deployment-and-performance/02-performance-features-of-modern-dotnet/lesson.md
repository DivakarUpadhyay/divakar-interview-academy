---
title: Performance features of modern .NET
slug: performance-features-of-modern-dotnet
grade: Advanced
priority: Medium
---

- `Span<T>`/`Memory<T>`, `ArrayPool<T>`, `stackalloc`: fewer allocations.
- `System.Text.Json` (fast, source-generated) instead of Newtonsoft for new code.
- Tiered compilation + Dynamic PGO, ReadyToRun, Native AOT.
- `ValueTask`, `IAsyncEnumerable`, `System.IO.Pipelines`, `Channel<T>`.
- `FrozenDictionary`/`FrozenSet` (.NET 8) for read-heavy lookups; `SearchValues<T>` for fast searches.
- Output caching, response compression, `HybridCache` (.NET 9).
- Measure with BenchmarkDotNet; profile with dotnet-trace / PerfView before optimising.
