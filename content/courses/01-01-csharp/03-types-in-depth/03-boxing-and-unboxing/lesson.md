---
title: Boxing and unboxing
slug: boxing-and-unboxing
grade: Basic
priority: High
---

**Boxing** wraps a value type in an object on the heap; unboxing extracts it back with an explicit cast.

```csharp
int n = 42;
object o = n;        // boxing: heap allocation + copy
int m = (int)o;      // unboxing: type check + copy
// long l = (long)o; // InvalidCastException: must unbox to the exact type

var old = new System.Collections.ArrayList();
old.Add(1);          // boxes: avoid non-generic collections
var modern = new List<int>();
modern.Add(1);       // no boxing: generics
```

Cost: an allocation and later GC work. Generics (C# 2.0) removed most boxing.

### How it works

Every value type can be treated as an `object`, but an `object` variable must point to something on the heap. So when you assign an `int` to `object`, the runtime allocates a small heap object, copies the number into it and gives you a reference: that is boxing. Unboxing checks that the object really holds that exact type and copies the value back out. Each box is a new allocation that the garbage collector must clean up later.

Boxing also happens quietly: when a struct is used through an interface it implements, when a value type goes into a non-generic collection, or when you pass it to a method that takes `object`.

### Common mistakes

- Unboxing to a different type: `(long)(object)42` throws `InvalidCastException`. Unbox to `int` first, then convert.
- Using `ArrayList`, `Hashtable` or `List<object>` for numbers in hot code.
- Expecting changes to a boxed struct to affect the original. The box holds a copy.
- Worrying about boxing in code that runs a few times. It only matters in tight loops and high-traffic paths.

### Real-world example

A metrics library stored counters in `Dictionary<string, object>`. Every increment boxed a new `long`, and under load the app spent noticeable time in garbage collection. Changing it to `Dictionary<string, long>` (and later `Interlocked` on a class field) removed millions of allocations per minute.

### Try it yourself

1. Add 1,000,000 ints to an `ArrayList` and to a `List<int>` and compare time and memory with `GC.GetTotalAllocatedBytes()`.
2. Box an `int`, then try to unbox it as `long` and read the exception.
3. Find a place in your own code where a struct is passed as an interface or `object`.
