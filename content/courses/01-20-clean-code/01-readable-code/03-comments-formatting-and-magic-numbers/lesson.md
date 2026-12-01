---
title: Comments, formatting and magic numbers
slug: comments-formatting-and-magic-numbers
grade: Basic
priority: Medium
---

- Good code explains **what**; comments explain why (business reason, workaround, link to ticket).
- Delete commented-out code: Git remembers it.
- Replace magic numbers/strings with named constants or enums: `if (age >= LegalDrivingAge)`.
- XML doc comments (`///`) for public APIs.
- Enforce formatting with `.editorconfig` + `dotnet format` in CI so reviews don't argue about spaces.
