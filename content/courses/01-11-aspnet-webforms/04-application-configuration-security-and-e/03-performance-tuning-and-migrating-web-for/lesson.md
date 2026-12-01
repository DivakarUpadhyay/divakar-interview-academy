---
title: Performance tuning and migrating Web Forms to modern .NET
slug: performance-tuning-and-migrating-web-forms-to-modern-dotnet
grade: Advanced
priority: Medium
---

**Performance:**

- Disable ViewState where not needed; page GridViews server-side; avoid huge UpdatePanels.
- Output caching: `<%@ OutputCache Duration="60" VaryByParam="id" %>`; data caching with `Cache`.
- `compilation debug="false"`; bundling and minification; compress static files in IIS.
- Async pages (`Async="true"` + `RegisterAsyncTask`) for slow I/O.
- Session: avoid storing large objects; use `EnableSessionState="ReadOnly"` or `False` where possible (session locking serialises requests from one user).

**Migration options:**

| Target | Effort | Notes |
|---|---|---|
| Stay on .NET Framework 4.8 | None | Supported with Windows; no new features |
| **ASP.NET Core MVC / Razor Pages** | High (rewrite UI) | Most common target; reuse business/data layers if extracted |
| **Blazor** (Server or United/Web App) | High | Component + event model feels closer to Web Forms |
| Incremental (strangler) | Medium, spread over time | YARP/IIS ARR routes migrated paths to the new Core app; share auth cookie and database; System.Web adapters help share session |

Steps: extract business logic from code-behind into class libraries (`netstandard2.0`), add tests, set up the new app beside the old, migrate page by page, retire old pages.
