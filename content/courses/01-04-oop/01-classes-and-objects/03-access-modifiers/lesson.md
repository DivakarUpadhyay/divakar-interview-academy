---
title: Access modifiers
slug: access-modifiers
grade: Basic
priority: High
---

| Modifier | Accessible from |
|---|---|
| `public` | Everywhere |
| `private` | Same class only (default for class members) |
| `protected` | Same class and derived classes |
| `internal` | Same assembly (default for top-level types) |
| `protected internal` | Same assembly **or** derived classes anywhere |
| `private protected` | Derived classes **in the same assembly** only |
| `file` (C# 11) | Same source file (for types) |

> **Interview tip:** the default access for class members is `private`; for a top-level class it is `internal`.
