---
title: Value types vs reference types
slug: value-types-vs-reference-types
grade: Basic
priority: High
---

| | Value types | Reference types |
|---|---|---|
| Examples | `int`, `double`, `bool`, `char`, `decimal`, `struct`, `enum`, `DateTime` | `class`, `string`, arrays, `delegate`, `interface`, `record` (class) |
| Variable holds | The data itself | A reference (address) to an object on the heap |
| Assignment | Copies the value | Copies the reference: both point to the same object |
| Default | `0`, `false`, ... | `null` |
| Stored | Inline: on the stack for locals, inside the containing object for fields | Object on the managed heap |

```csharp
struct Point { public int X; }
class Box { public int X; }

var p1 = new Point { X = 1 };
var p2 = p1;      // copy
p2.X = 99;
Console.WriteLine(p1.X); // 1

var b1 = new Box { X = 1 };
var b2 = b1;      // same object
b2.X = 99;
Console.WriteLine(b1.X); // 99
```

> **Interview tip:** "Value types live on the stack" is only partly true. A value-type *field* inside a class lives on the heap with that object. Say: value types are stored *inline* where they are declared.

### How it works

A variable of a value type *is* the data: an `int` variable holds 4 bytes of number. A variable of a reference type holds an address, and the object lives on the managed heap. Assigning or passing a value type copies all of its data; assigning a reference type copies only the address, so two variables can point at one object. That single rule explains most "why did my change disappear?" and "why did this change somewhere else?" bugs.

`==` follows the same idea. For value types (and records) it compares the data. For classes it compares *identity*, meaning "is this the same object?", unless the class overrides it. `string` overrides it, which is why two strings with the same text are equal.

### Common mistakes

- Changing a struct you got from a list: `points[0].X = 5` doesn't compile for `List<Point>` (error CS1612) because the indexer returns a copy. Replace the whole item instead.
- Making large or mutable structs. Every assignment copies them, and edits made to a copy are lost silently.
- Expecting a method to replace the caller's object without `ref`. The method gets a copy of the reference, not the caller's variable.
- Comparing two class instances with `==` and expecting their properties to be compared.

### Real-world example

`DateTime`, `decimal`, `Guid` and `TimeSpan` are all structs: small values that are copied and compared by content. Business entities like `Customer` and `Order` are classes, because the same customer object is shared by the service, the cache and the EF change tracker, and a change should be seen by all of them.

### Try it yourself

1. Write a method that takes a `Point` struct and a `Box` class, changes `X` on both, and print the values back in `Main`.
2. Put a `Point` struct in a `List<Point>`, try `list[0].X = 5`, read the compiler error, then fix it.
3. Compare two `new Box { X = 1 }` objects with `==`, then change `Box` to a `record` and compare again.
