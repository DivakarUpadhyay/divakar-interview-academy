---
title: Case studies: notification service, file storage and ride booking (outlines)
slug: case-studies-notification-service-file-storage-and-ride-booking-outlines
grade: Advanced
priority: Medium
---

**Notification service:** API receives "notify user X with template T" → validates preferences (opt-outs, quiet hours) → queues per channel (email, SMS, push) → workers call providers (SendGrid, Twilio, FCM) with retries and dead-letter queues → delivery status stored; rate limits per user; templates and localisation; idempotency keys to avoid duplicate sends.

**File storage (like Dropbox/OneDrive):** files split into chunks (e.g. 4 MB) with hashes → upload only changed chunks (deduplication) directly to object storage via signed URLs → metadata service (SQL) stores file tree, versions, chunk lists → sync service notifies other devices (long polling/WebSockets) → CDN for downloads; conflict handling with versions.

**Ride booking (like Uber):** drivers send location every few seconds → location service stores latest positions in an in-memory geo index (geohash/quadtree, Redis GEO) → rider requests a ride → matching service finds nearby available drivers and offers the trip → trip service manages state machine (requested → accepted → started → completed) → pricing (surge) and payment services → events to analytics. Strong consistency on assigning one driver per trip (conditional update/lock), eventual elsewhere.

### How it works

These three designs reuse the same building blocks in different proportions. The notification service is a **queue-and-worker** system: fan out by channel, retry each provider independently and respect user preferences. File storage is mostly **metadata plus object storage**: chunking means a small edit uploads a few megabytes instead of the whole file, and hashes let identical chunks be stored once. Ride booking is a **real-time geo** problem: millions of location updates go to an in-memory index, and only the trip assignment needs a strongly consistent, atomic write.

### Common mistakes

- Sending notifications synchronously from the API that triggered them, so a slow SMS provider slows down checkout.
- Storing whole files again on every save in a file-sync system.
- Writing every driver location update to a relational database; keep the latest position in memory and archive the history in bulk.
- Assigning a driver with read-then-write logic, so two riders get the same driver.

### Real-world example

A food-delivery company uses all three patterns: rider and driver locations in Redis GEO, order and payment events in a queue that drives SMS and push notifications ("your food is on its way"), and restaurant menu photos uploaded straight to blob storage through signed URLs and served by a CDN.

### Try it yourself

1. Choose one of the three systems and write its full requirements, estimation and API, following the URL shortener lesson.
2. For ride booking, store driver positions with Redis `GEOADD` and find drivers within 2 km with `GEOSEARCH`.
3. For notifications, design the table that stores user preferences and quiet hours.
