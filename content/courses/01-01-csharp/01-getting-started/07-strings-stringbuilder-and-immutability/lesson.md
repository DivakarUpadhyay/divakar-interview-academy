---
title: Strings, StringBuilder and immutability
slug: strings-stringbuilder-and-immutability
grade: Basic
priority: High
---

`string` is a **reference type that behaves like a value**: it is immutable, every "change" creates a new string.

```csharp
string s = "a";
s += "b";            // allocates a new string "ab"; "a" becomes garbage

var sb = new StringBuilder();
for (int i = 0; i < 1000; i++) sb.Append(i).Append(',');
string csv = sb.ToString();   // one final allocation
```

- Use `StringBuilder` when concatenating in loops; for a few concatenations `+` or interpolation is fine.
- **String interning:** identical literals share one instance (`string.Intern`).
- Compare with `string.Equals(a, b, StringComparison.OrdinalIgnoreCase)` rather than `ToLower()`.
- `string.IsNullOrWhiteSpace(x)` covers `null`, `""` and `"   "`.

### How it works

A `string` is an object on the heap holding UTF-16 characters, and it can never change after it is created. `s += "b"` doesn't edit `s`: it allocates a new string with the old text plus `"b"` and points `s` at it. In a loop of 10,000 appends that means 10,000 strings, each copying everything before it, so the work grows with the square of the length.

`StringBuilder` keeps a growable buffer of characters and only builds a `string` when you call `ToString()`. Immutability has upsides too: strings are safe to share between threads, they work as dictionary keys, and literals with the same text are stored once (interning).

### Common mistakes

- `+=` inside a loop that builds a big report, CSV or HTML. Use `StringBuilder` or `string.Join`.
- `a.ToLower() == b.ToLower()`. It allocates two new strings and is wrong for some languages (the Turkish "i"). Use `string.Equals(a, b, StringComparison.OrdinalIgnoreCase)`.
- Building SQL by concatenating user input, which allows SQL injection. Use parameters.
- Using `StringBuilder` for two or three pieces. Interpolation (`$"{a} {b}"`) is clearer and just as fast there.

### Real-world example

A nightly export writes 200,000 order lines to CSV. The first version used `csv += line + "\n"` and took minutes while memory kept growing. Switching to a `StreamWriter` that writes each line straight to the file made it finish in seconds with flat memory, because the full text never had to sit in memory at all.

### Try it yourself

1. Time 50,000 appends with `+=` and with `StringBuilder` using `Stopwatch`, and compare.
2. Write a method that checks whether two user names are equal ignoring case, without `ToLower`.
3. Use `string.Join(", ", names)` to replace a loop that adds commas by hand.
