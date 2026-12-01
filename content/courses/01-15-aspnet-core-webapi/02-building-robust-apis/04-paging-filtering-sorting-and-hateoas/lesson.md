---
title: Paging, filtering, sorting and HATEOAS
slug: paging-filtering-sorting-and-hateoas
grade: Intermediate
priority: High
---

```csharp
public record OrderQuery(string? Status, string? Sort = "-createdAt", int Page = 1, int PageSize = 20);

public async Task<PagedResult<OrderDto>> ListAsync(OrderQuery q, CancellationToken ct)
{
    var query = db.Orders.AsNoTracking();
    if (q.Status is not null) query = query.Where(o => o.Status == q.Status);
    query = q.Sort == "-createdAt" ? query.OrderByDescending(o => o.CreatedAt) : query.OrderBy(o => o.CreatedAt);
    var total = await query.CountAsync(ct);
    var items = await query.Skip((q.Page - 1) * q.PageSize).Take(Math.Min(q.PageSize, 100))
                           .Select(o => new OrderDto(o.Id, o.Customer.Name, o.Total, o.Status)).ToListAsync(ct);
    return new(items, total, q.Page, q.PageSize);
}
```

- Cap the page size. For large/realtime data use **keyset (cursor) pagination**: `WHERE Id > @lastId ORDER BY Id`: stable and fast, no deep `OFFSET`.
- **HATEOAS** (hypermedia links in responses) is REST's top maturity level (Richardson Maturity Model level 3); rarely fully used in practice.

### How it works

The query is built step by step as an `IQueryable`, so nothing runs until `CountAsync` and `ToListAsync`. EF turns the chain into one SQL statement with `WHERE`, `ORDER BY` and `OFFSET ... FETCH`. Offset paging is simple, but the database still has to walk past every skipped row, so page 5,000 is much slower than page 1. Keyset paging remembers the last value you saw and asks for rows after it, which uses the index directly.

### Common mistakes

- Paging without a stable `ORDER BY`. SQL Server doesn't promise an order, so rows can repeat or vanish between pages. Add a tie-breaker: `.OrderByDescending(o => o.CreatedAt).ThenBy(o => o.Id)`.
- No maximum page size, so `?pageSize=1000000` loads the whole table.
- Building sort from user input with string concatenation into SQL. Map allowed sort names to expressions instead.
- Running `CountAsync` on huge tables for every request. Consider "has more" instead of an exact total.

### Real-world example

An admin grid of 3 million orders uses offset paging for the first pages people actually click, with the total shown. The "export all" job and the mobile app's infinite scroll use keyset paging (`?after=98231`), which stays equally fast at the end of the table.

### Try it yourself

1. Add `?sort=total` and `?sort=-total` using a dictionary of allowed sort expressions.
2. Implement keyset paging with an `after` cursor and return `nextCursor` in the response.
3. Look at the SQL for page 1 and page 1,000 with offset paging and compare the timings.
