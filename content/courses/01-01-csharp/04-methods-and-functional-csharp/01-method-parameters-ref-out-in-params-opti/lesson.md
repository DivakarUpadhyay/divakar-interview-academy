---
title: Method parameters: ref, out, in, params, optional, named
slug: method-parameters-ref-out-in-params-optional-named
grade: Basic
priority: High
---

```csharp
void Swap(ref int a, ref int b) { (a, b) = (b, a); }   // caller's variables change
bool TryParseAge(string s, out int age) => int.TryParse(s, out age); // must assign
double Length(in Vector3 v) => Math.Sqrt(v.X * v.X);  // read-only by reference (avoids copy of big struct)
int Sum(params int[] xs) => xs.Sum();                  // Sum(1,2,3)
void Send(string to, string subject = "Hi", bool urgent = false) { }

int x = 1, y = 2;
Swap(ref x, ref y);
Send("a@b.com", urgent: true);   // named argument skips optional ones
```

- **Pass by value** (default): for reference types the *reference* is copied, so the method can mutate the object but cannot make the caller point to a different one, unless you use `ref`.

### How it works

By default C# passes **a copy** of each argument. For a value type that is a copy of the data; for a reference type it is a copy of the reference, so the method can change the object's contents but not which object the caller's variable points at. `ref` passes the caller's variable itself, so the method can read and replace it. `out` is like `ref` but the method must assign it, and the caller doesn't have to initialise it. `in` passes by reference but read-only, to avoid copying large structs.

Optional parameter defaults are compiled **into the caller**. If a library changes `subject = "Hi"` to `subject = "Hello"`, callers keep sending `"Hi"` until they are recompiled.

### Common mistakes

- Using `ref`/`out` to return several values in new code. A tuple or a small record is clearer: `(bool ok, int age) Parse(...)`.
- Changing default values in a public library and expecting existing callers to pick them up.
- Long lists of optional `bool` parameters: `Send("a@b.com", true, false, true)`. Use named arguments or an options object.
- Expecting `ref`/`out` in async methods. Async methods and iterators can't take `ref`, `out` or `in` parameters.

### Real-world example

The whole `TryParse` family (`int.TryParse`, `Guid.TryParse`, `Dictionary.TryGetValue`) uses `out` so the method can return a `bool` for success and the value at the same time, without throwing. Reading user input with `if (!int.TryParse(text, out var qty)) return BadRequest();` is a pattern you'll see in almost every codebase.

### Try it yourself

1. Write `bool TryParsePrice(string text, out decimal price)` that accepts `"12.50"` and `"12,50"`.
2. Rewrite it to return `(bool Ok, decimal Price)` and compare the calling code.
3. Write a method with two optional parameters and call it using only the second one by name.
