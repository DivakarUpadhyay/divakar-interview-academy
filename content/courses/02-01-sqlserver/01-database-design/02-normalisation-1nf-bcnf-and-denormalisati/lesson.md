---
title: Normalisation (1NF → BCNF) and denormalisation
slug: normalisation-1nf-bcnf-and-denormalisation
grade: Basic
priority: High
---

| Form | Rule | Fix example |
|---|---|---|
| **1NF** | Atomic values, no repeating groups | `Phones = '98..,99..'` → separate `CustomerPhones` rows |
| **2NF** | 1NF + no **partial** dependency on part of a composite key | `OrderItems(OrderId, ProductId, ProductName)` → move `ProductName` to `Products` |
| **3NF** | 2NF + no **transitive** dependency (non-key → non-key) | `Employees(DeptId, DeptName)` → move `DeptName` to `Departments` |
| **BCNF** | Every determinant is a candidate key | Stricter 3NF for overlapping candidate keys |
| 4NF / 5NF | No multi-valued / join dependencies | Rare in interviews |

**Denormalisation**: deliberately adding redundancy (e.g. storing `OrderTotal`, reporting tables, star schemas) to speed reads at the cost of update complexity. OLTP systems: normalise to 3NF. Data warehouses: denormalised star schemas (facts + dimensions).

### How it works

Normalisation means storing each fact in exactly one place. If a department's name lives only in `Departments`, renaming it is one `UPDATE` and every report sees the new name. If it is copied into every employee row, a rename has to touch thousands of rows, and one missed row gives you two spellings of the same department. The normal forms are just a checklist for finding those copies: repeating lists (1NF), facts that depend on only part of a key (2NF) and facts that depend on another non-key column (3NF).

Denormalisation is the opposite trade: you copy data on purpose so that reads need fewer joins, and accept that writes must keep the copies in sync.

### Common mistakes

- Comma-separated lists in a column (`Tags = 'sql,dotnet,azure'`). You can't index, join or validate the values. Use a child table.
- Over-normalising: splitting every attribute into its own table so simple screens need eight joins.
- Copying a value that can change (a customer's address) into orders without deciding whether you want the *current* value or the value *at the time of the order*.
- Denormalising before measuring. Most join performance problems are missing indexes, not too many tables.

### Real-world example

An invoice stores `UnitPrice` and the customer's billing address at the moment of sale, even though `Products` and `Customers` also hold them. That is deliberate denormalisation: if the price changes next month, last month's invoices must still show what the customer actually paid. Meanwhile the product name, category and stock live only in their own tables.

### Try it yourself

1. Take a spreadsheet-style table `Orders(OrderId, CustomerName, CustomerPhone, Product1, Product2, Product3)` and normalise it to 3NF.
2. Name one column in your current project that is stored in two places, and decide if that is intentional.
3. Design a reporting table for monthly sales per product and explain how you'd keep it up to date.
