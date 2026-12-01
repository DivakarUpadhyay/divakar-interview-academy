---
title: PostBack, AutoPostBack and ViewState: how they work
slug: postback-autopostback-and-viewstate-how-they-work
grade: Intermediate
priority: High
---

- A Web Forms page wraps everything in **one `<form runat="server">`** that posts back to the same URL.
- **PostBack** = the browser submits the form to the same page; the page object is created again from scratch on the server, rebuilds controls, restores state and raises the events.
- `AutoPostBack="true"` makes controls like DropDownList post immediately on change (via `__doPostBack` JavaScript); `__EVENTTARGET` and `__EVENTARGUMENT` hidden fields tell the server which control fired.
- `IsPostBack` is `false` on the first GET and `true` on postbacks.

**ViewState:**

```html
<input type="hidden" name="__VIEWSTATE" id="__VIEWSTATE" value="/wEPDwUKLTY1NDU2MTc0MQ9kFgJmD2QWAg..." />
```

- Stores control properties that changed programmatically (e.g. a Label's text, a GridView's data) so they survive postbacks.
- Base64-encoded, **signed** (MAC) to prevent tampering, optionally encrypted (`ViewStateEncryptionMode`), but not secret by default; never store sensitive data.
- Grows page size and slows requests: large GridViews can produce hundreds of KB.
- Control: `EnableViewState="false"` per control/page, `ViewStateMode="Disabled"` + enable selectively (4.0+), store state elsewhere.
- **ControlState**: a small, separate state that controls need to function (e.g. GridView page index); cannot be turned off.

```csharp
// Your own values in ViewState (per page, survives postbacks of that page)
private int CurrentStep
{
    get => (int?)ViewState["Step"] ?? 1;
    set => ViewState["Step"] = value;
}
```
