---
title: Collections overview: generic vs non-generic
slug: collections-overview-generic-vs-non-generic
grade: Basic
priority: High
---

| Type | When to use | Lookup |
|---|---|---|
| `T[]` | Fixed size | O(1) by index |
| `List<T>` | Growable list | O(1) index, O(n) search |
| `Dictionary<TKey,TValue>` | Key → value | O(1) average |
| `HashSet<T>` | Unique items, fast `Contains` | O(1) average |
| `Queue<T>` / `Stack<T>` | FIFO / LIFO | O(1) enqueue/push |
| `LinkedList<T>` | Many inserts/removes in the middle | O(1) insert with a node |
| `SortedDictionary` / `SortedList` | Ordered keys | O(log n) |
| `ConcurrentDictionary`, `ConcurrentQueue` | Multi-threaded access | thread-safe |
| `ImmutableList`, `FrozenDictionary` (.NET 8) | Read-only shared data |: |

```csharp
var prices = new Dictionary<string, decimal> { ["pen"] = 10m, ["book"] = 250m };
if (prices.TryGetValue("pen", out var p)) Console.WriteLine(p);

int[] nums = [5, 3, 8];          // collection expression (C# 12)
List<int> list = [.. nums, 10];   // spread
```

- `IEnumerable<T>` = can be iterated; `ICollection<T>` adds Count/Add/Remove; `IList<T>` adds index access.
- Prefer returning `IReadOnlyList<T>`/`IEnumerable<T>` from public APIs.

**Generic vs non-generic collections:**

| Non-generic (`System.Collections`, .NET 1.x) | Generic replacement (`System.Collections.Generic`, .NET 2.0+) |
|---|---|
| `ArrayList` | `List<T>` |
| `Hashtable` | `Dictionary<TKey, TValue>` |
| `SortedList` | `SortedList<TKey, TValue>` |
| `Stack`, `Queue` | `Stack<T>`, `Queue<T>` |

Generic collections are **type-safe** (compile-time errors instead of runtime `InvalidCastException`) and faster for value types (no boxing). Use the non-generic ones only when maintaining old code.

### How it works

Every collection is a trade-off between how fast you can find, add and remove items. `List<T>` stores items next to each other in an array, so reading by index is instant but finding a value means checking each item. `Dictionary` and `HashSet` turn a key into a hash code that points almost directly at the right bucket, so a lookup takes about the same time for 10 items or 10 million. Sorted collections keep a tree or sorted array, so they cost a little more per operation but stay in order.

The interfaces describe what a caller may do. Returning `IReadOnlyList<T>` says "you can read this, not change it", which keeps other code from modifying your internal list.

### Common mistakes

- Calling `list.Contains(x)` inside a loop over another big list. That is O(n × m); put the values in a `HashSet<T>` first.
- Using `ConcurrentDictionary` everywhere "to be safe". It is slower than `Dictionary` and only needed when several threads write at the same time.
- Changing a collection while looping over it with `foreach`, which throws ["Collection was modified"](/errors/csharp-collection-was-modified-enumeration-operation-may-not-execute).
- Returning a `List<T>` from a public method when the caller only needs to read it.

### Real-world example

An import job checks 500,000 incoming rows against 200,000 existing customer emails. With `List<string>.Contains` it ran for over an hour. Loading the emails once into a `HashSet<string>(StringComparer.OrdinalIgnoreCase)` brought it down to a couple of seconds, with one line changed.

### Try it yourself

1. Fill a `List<int>` and a `HashSet<int>` with 1,000,000 numbers and time 10,000 `Contains` calls on each.
2. Pick the right collection for: a print queue, browser back history, unique tags, and product price by SKU.
3. Change a method that returns `List<Order>` to return `IReadOnlyList<Order>` and see which callers break.
