---
title: Case study: URL shortener
slug: case-study-url-shortener
grade: Intermediate
priority: High
---

A URL shortener is the classic first design question because it is small enough to finish in 45 minutes but touches estimation, API design, id generation, caching, redirects and analytics.

**Requirements**

- Functional: create a short link for a long URL (optional custom alias and expiry); visiting the short link redirects; the owner sees click counts.
- Non-functional: redirects in < 50 ms, very high availability (a broken link breaks someone's campaign), links never collide.

**Estimation**

| Item | Calculation | Result |
|---|---|---|
| New links | 100M per month ÷ (30 × 86,400) | ≈ 40 writes/s |
| Redirects | 100:1 read:write | ≈ 4,000 reads/s, peak ~20k/s |
| Storage | 100M × 12 months × 5 years × ~500 bytes | ≈ 3 TB |
| Code length | 62 characters (a–z, A–Z, 0–9), 7 characters | 62⁷ ≈ 3.5 trillion codes |

**Design**

```text
Create:   Client → API → ID generator (Snowflake / range per server) → base62(id) → Links table (Code PK, LongUrl, OwnerId, ExpiresAt)
Redirect: Client → CDN/edge → Redirect service → Redis (code → URL) → on miss: Links table → 301/302
Clicks:   Redirect service → queue / event stream (code, time, country, referrer) → analytics workers → aggregated counts
```

### How it works

The short code is just a unique number written in base 62. A central counter would be a bottleneck, so each API server either generates Snowflake-style ids or takes a **range** of ids at a time (server A gets 1–10,000, server B 10,001–20,000) from a small coordination table. Converting the id to base 62 gives a short, collision-free code with no "does it exist?" check. Custom aliases are the exception: they are inserted with a unique constraint and rejected if taken.

Redirects are almost pure reads of data that never changes, so they are cached aggressively in Redis and even at the edge. The choice of status code matters: **301** (permanent) lets browsers cache the redirect, cutting load but hiding repeat clicks from your analytics; **302** (temporary) sends every click through your servers so you can count it.

### Common mistakes

- Hashing the long URL (MD5) and taking the first 7 characters. Different URLs can produce the same prefix, so you need collision checks anyway.
- Writing a click row to the main database on every redirect. At 20,000 redirects a second, analytics would take the database down. Send clicks to a queue and aggregate.
- Sequential, guessable codes for private links. Anyone can step through them; add randomness or a longer code for private links.
- Forgetting abuse: shortened links are used to hide phishing and malware, so scan URLs and support takedowns.

### Real-world example

Marketing teams create a short link for a TV advert and a QR code on posters. In the first minute after the advert airs, traffic jumps to 50 times normal. Because redirects are served from Redis and the edge, and click events go to a queue, the spike costs little more than extra queue messages, and the stats dashboard catches up a few seconds later.

### Try it yourself

1. Write `Encode(long id)` and `Decode(string code)` for base 62 in C# and test them on 10,000 random ids.
2. Build the redirect endpoint with an in-memory cache and measure how many redirects a second it serves.
3. Extend the design so a link can expire and so its owner can see clicks per day for the last 30 days.
