---
title: List<T> and Dictionary<TKey, TValue> in depth
slug: list-t-and-dictionary-tkey-tvalue-in-depth
grade: Basic
priority: High
---

```csharp
var names = new List<string> { "Ravi", "Asha" };
names.Add("Meera");
names.AddRange(["Kiran", "John"]);
names.Insert(0, "Zoya");                  // at index
names.Remove("John");                     // first match; returns bool
names.RemoveAt(0);
names.RemoveAll(n => n.StartsWith("K"));
bool hasAsha = names.Contains("Asha");
int idx = names.IndexOf("Meera");
string? first = names.Find(n => n.Length > 4);
names.Sort();                             // in place
names.ForEach(Console.WriteLine);
Console.WriteLine($"{names.Count} items, capacity {names.Capacity}");
```

- `List<T>` is a resizable array: `Count` = items, `Capacity` = allocated slots; when full it **doubles** and copies, pass an initial capacity if you know the size.
- Index access O(1); `Contains`/`IndexOf`/`Remove` are O(n); inserting at the start is O(n).

```csharp
var stock = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)
{
    ["pen"] = 10,
    ["book"] = 4
};
stock.Add("bag", 2);                      // throws ArgumentException if the key exists
stock["pen"] = 12;                        // add or overwrite
if (stock.TryGetValue("book", out int qty)) Console.WriteLine(qty);
stock.TryAdd("pen", 99);                  // false: key already there, no exception
bool removed = stock.Remove("bag");
foreach (var (item, count) in stock) Console.WriteLine($"{item}: {count}");
// var x = stock["laptop"];               // KeyNotFoundException: use TryGetValue
```

- Average O(1) lookup using the key's `GetHashCode()` and `Equals()`; keys must be unique and not null.
- Iteration order is **not guaranteed**: use `SortedDictionary`/`SortedList` or sort with LINQ when order matters.
- Custom key types must override `Equals` and `GetHashCode` consistently (records do this for you).

### How it works

A `Dictionary` keeps an array of buckets. To add a key, it calls `GetHashCode()`, uses the number to pick a bucket and stores the entry there. To find a key, it does the same and then calls `Equals()` on the few entries in that bucket. That is why lookups are O(1) on average, and why a key's hash code must never change while the key is in the dictionary.

`List<T>` wraps an array. When `Count` reaches `Capacity`, it allocates a new array twice as large and copies everything over. That copy is rare, so `Add` is still fast on average, but if you know you'll add 100,000 items, `new List<T>(100_000)` avoids the repeated copies.

### Common mistakes

- `dict[key]` on a key that might be missing, which throws `KeyNotFoundException`. Use `TryGetValue`.
- `ContainsKey` followed by `dict[key]`. That is two lookups; `TryGetValue` does one.
- Using a mutable class as a key and changing a field that is part of its hash code. The entry is still in the dictionary but can never be found again.
- Removing items from a `List` with `RemoveAt` inside a forward `for` loop, which skips the next item. Use `RemoveAll` or loop backwards.

### Real-world example

An order service caches exchange rates in a `Dictionary<string, decimal>` created with `StringComparer.OrdinalIgnoreCase`, so `"usd"`, `"USD"` and `"Usd"` all hit the same entry. Prices are converted with `TryGetValue`, and a missing currency returns a clear validation error instead of a crash.

### Try it yourself

1. Count how many times each word appears in a paragraph using a `Dictionary<string, int>`, ignoring case.
2. Make a `record` with `Id` and `Code` and use it as a dictionary key; then try the same with a class without overriding `Equals`.
3. Remove all odd numbers from a list three ways (`RemoveAll`, backwards loop, LINQ `Where`) and compare the results.
