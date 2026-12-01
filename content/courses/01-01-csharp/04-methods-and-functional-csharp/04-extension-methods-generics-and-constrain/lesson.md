---
title: Extension methods, generics and constraints
slug: extension-methods-generics-and-constraints
grade: Intermediate
priority: High
---

```csharp
public static class StringExtensions
{
    public static bool IsEmail(this string s) => s.Contains('@');   // call as "x@y.com".IsEmail()
}

public class Repository<T> where T : class, IEntity, new()
{
    private readonly List<T> _items = [];
    public T Create() { var t = new T(); _items.Add(t); return t; }
}

T Max<T>(T a, T b) where T : IComparable<T> => a.CompareTo(b) >= 0 ? a : b;
```

Constraints: `where T : class`, `struct`, `new()`, `notnull`, `unmanaged`, a base class, an interface, or `T : U`.

**Covariance / contravariance:** `IEnumerable<out T>` lets `IEnumerable<string>` be used as `IEnumerable<object>`; `Action<in T>` lets `Action<object>` be used as `Action<string>`: see the next lesson.

### How it works

An extension method is a static method that the compiler lets you call as if it were an instance method. `"x@y.com".IsEmail()` compiles to `StringExtensions.IsEmail("x@y.com")`. It can't see private members, and if the type already has an instance method with the same signature, the instance method wins. C# 14 adds `extension` blocks, which also allow extension properties.

Generics let you write code once for many types while keeping type safety. For reference types the runtime shares one compiled copy; for each value type it creates a specialised copy, which is why `List<int>` needs no boxing. Constraints tell the compiler what `T` can do, so you can call `CompareTo` or `new T()` inside generic code.

### Common mistakes

- Adding extension methods to `object` or `string` for very specific business logic, so they show up in every IntelliSense list.
- Hiding expensive work (database calls) behind an innocent-looking extension method.
- Writing `Repository<T>` with no constraint and then casting `T` inside. Add `where T : IEntity` instead.
- Over-generalising: a generic method used by one type is harder to read than a normal one.

### Real-world example

All of LINQ (`Where`, `Select`, `OrderBy`) is extension methods on `IEnumerable<T>` and `IQueryable<T>`. In ASP.NET Core, `builder.Services.AddOrders()` is a common team pattern: an extension method on `IServiceCollection` that registers everything a feature needs, which keeps `Program.cs` short.

### Try it yourself

1. Write `IServiceCollection AddReporting(this IServiceCollection services)` that registers two services.
2. Write a generic `T Clamp<T>(T value, T min, T max) where T : IComparable<T>` and use it with `int` and `DateTime`.
3. Write `string Truncate(this string s, int max)` and handle `null` and short strings.
