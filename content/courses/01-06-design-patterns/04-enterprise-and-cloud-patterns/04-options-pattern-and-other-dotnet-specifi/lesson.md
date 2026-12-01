---
title: Options pattern and other .NET-specific patterns
slug: options-pattern-and-other-dotnet-specific-patterns
grade: Intermediate
priority: Medium
---

```csharp
public class SmtpSettings { public string Host { get; set; } = ""; public int Port { get; set; } }
builder.Services.Configure<SmtpSettings>(builder.Configuration.GetSection("Smtp"));
builder.Services.AddOptions<SmtpSettings>().BindConfiguration("Smtp").ValidateDataAnnotations().ValidateOnStart();

public class Mailer(IOptions<SmtpSettings> opt) { private readonly SmtpSettings _s = opt.Value; }
```

`IOptions<T>` (singleton, read once), `IOptionsSnapshot<T>` (scoped, re-read per request), `IOptionsMonitor<T>` (singleton with change notifications).

Also: **Specification** pattern (encapsulate query criteria), Result pattern (return success/failure objects instead of throwing for expected errors), Null Object, Lazy loading.
