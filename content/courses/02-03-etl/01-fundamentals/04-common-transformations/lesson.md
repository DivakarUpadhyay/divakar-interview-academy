---
title: Common transformations
slug: common-transformations
grade: Basic
priority: Medium
---

- **Cleansing**: trim, fix case, standardise formats (dates, phone numbers), handle NULLs/defaults.
- **Validation**: reject or flag rows breaking rules (missing keys, invalid dates).
- **Deduplication**: `ROW_NUMBER() OVER (PARTITION BY businessKey ORDER BY ModifiedAt DESC)`.
- **Lookups**: map business keys to surrogate keys of dimensions.
- **Derivations**: calculated columns (Margin = Revenue − Cost).
- **Data type conversion**: string → date/decimal (with error handling).
- **Aggregation**, pivot/unpivot, split/merge columns, joins/merges across sources.
- **Conforming**: same meaning and codes across sources (e.g. Gender 'M'/'Male'/1 → 'M').
