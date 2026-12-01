---
title: Prototype
slug: prototype
grade: Intermediate
priority: Low
---

Create new objects by **cloning** an existing one.

```csharp
public record ReportTemplate(string Title, string Font, IReadOnlyList<string> Columns);
var monthly = new ReportTemplate("Monthly", "Segoe UI", ["Date", "Sales"]);
var weekly = monthly with { Title = "Weekly" };     // records give shallow cloning via 'with'
```

Watch out for **shallow vs deep copy**: `MemberwiseClone()` and `with` copy references to nested objects.
