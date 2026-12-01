---
title: Nullable types and null safety
slug: nullable-types-and-null-safety
grade: Intermediate
priority: High
---

```csharp
int? maybe = null;                 // Nullable<int>
if (maybe.HasValue) Console.WriteLine(maybe.Value);
int value = maybe ?? -1;

#nullable enable                   // nullable reference types (C# 8): on by default in new projects
string name = "x";                 // must not be null
string? middle = null;             // may be null
Console.WriteLine(middle?.Length); // compiler warns if you dereference without a check
string sure = middle!;             // null-forgiving operator: you promise it isn't null
```

Nullable reference types are **compile-time warnings only**; at runtime a `string` can still be null if a warning was ignored.

### How it works

There are two separate features. `int?` is really `Nullable<int>`, a struct with a `HasValue` flag and a `Value`, so value types can say "no value". **Nullable reference types** (`string?`) don't change the runtime at all: they are annotations that let the compiler track which variables might be null and warn you before you dereference one. With `<Nullable>enable</Nullable>`, a plain `string` means "never null" and `string?` means "might be null".

The compiler follows your checks: after `if (name is null) return;` it knows `name` is safe below. That moves the classic [NullReferenceException](/errors/csharp-object-reference-not-set-to-an-instance-of-an-object) from production to a compile-time warning.

### Common mistakes

- Using `!` (null-forgiving) to silence warnings without checking. The warning disappears, the crash stays.
- Turning nullable on for an old project and fixing 2,000 warnings in one go. Enable it file by file with `#nullable enable`.
- Leaving warnings as warnings. Add `<WarningsAsErrors>nullable</WarningsAsErrors>` once the project is clean.
- Forgetting that data from JSON, the database or reflection can still be null even when the type says it isn't. Validate at the edges.

### Real-world example

With nullable enabled, EF Core reads the annotations too: `string Name` becomes a `NOT NULL` column and `string? MiddleName` becomes nullable, so the database schema matches what the code promises. Teams that switch it on usually find a handful of real null bugs in the first week.

### Try it yourself

1. Enable nullable in a small project and fix each warning properly, without using `!`.
2. Write a method that returns `Customer?` and make every caller handle the null case.
3. Use `??`, `?.` and `??=` once each in a realistic line of code.
