---
title: Case study: news feed (social timeline)
slug: case-study-news-feed-social-timeline
grade: Advanced
priority: High
---

**Requirements:** post, follow, see a feed of followed users' posts sorted by time; 100M DAU; feed load < 200 ms.

**Two ways to build the feed:**

| | Fan-out on write (push) | Fan-out on read (pull) |
|---|---|---|
| How | When a user posts, insert the post id into each follower's feed list (Redis) | When a user opens the feed, fetch recent posts from everyone they follow and merge |
| Read cost | Very fast | Slow for users following many |
| Write cost | Huge for celebrities with millions of followers | Cheap |

**Hybrid (used by large networks):** push for normal users; for celebrities, pull their posts at read time and merge.

```text
Client → LB → Post service → Posts DB (sharded by post id) → event "PostCreated" → Fan-out workers → Redis feed lists (per user, last 500 ids)
Client → LB → Feed service → Redis feed list + celebrity posts → hydrate posts from cache/DB → media via CDN
```

Extras: pagination with cursors (not offsets), ranking service, counters for likes eventually consistent, notifications via a queue.

### How it works

The feed is a read-heavy problem: people open their feed far more often than they post. Fan-out on write does the work once at post time, so each feed read is a single fast lookup of a precomputed list. The catch is accounts with millions of followers: one post would trigger millions of writes. The hybrid model treats those few accounts differently, merging their recent posts in at read time, so neither path explodes.

The feed list holds only **post ids**. Post content, author names and like counts are fetched ("hydrated") from caches, so edits and deletions show up everywhere without rewriting millions of feed lists.

### Common mistakes

- Building the feed with one big SQL query over all followed users' posts on every request. It works for a demo and collapses at scale.
- Storing full post content in every follower's feed list, so an edit means millions of updates.
- Offset pagination on a feed that changes every second, which gives repeated or skipped posts. Use a cursor (last seen post id or timestamp).
- Exact real-time like counts on viral posts, which turn one row into a hot spot. Count in memory and write in batches.

### Real-world example

Large social networks keep roughly the last few hundred post ids per active user in an in-memory store, and rebuild a feed from scratch for users who haven't logged in for weeks, instead of maintaining feeds for inactive accounts. That cuts fan-out work dramatically, because most followers of a popular account are not active on a given day.

### Try it yourself

1. Estimate the writes per second for fan-out on write if 10 million users post twice a day and have 200 followers on average.
2. Pick a follower threshold for "celebrity" accounts and explain how you'd tune it.
3. Design the cursor format for the feed API and show two pages of requests and responses.
