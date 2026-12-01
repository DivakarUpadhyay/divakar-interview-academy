---
title: Passing data: ViewData, ViewBag, TempData, Session and strongly typed models
slug: passing-data-viewdata-viewbag-tempdata-session-and-strongly-typed-models
grade: Intermediate
priority: High
---

| Mechanism | Type | Lifetime | Typical use |
|---|---|---|---|
| **Strongly typed model** | `View(model)` + `@model` | One request | The main data: IntelliSense, compile-time checks (preferred) |
| ViewData | `ViewDataDictionary` (string keys) | Current request, controller → view | Small extras |
| ViewBag | `dynamic` wrapper over ViewData | Current request | Title, small extras (no compile-time checking) |
| **TempData** | Dictionary backed by Session (default) | Until read in a **subsequent** request | Messages after redirect (Post-Redirect-Get) |
| Session | `Session["key"]` | User session | Cart, wizard state |

`TempData.Keep("key")` keeps a value for another request; `TempData.Peek("key")` reads without marking it for deletion.
