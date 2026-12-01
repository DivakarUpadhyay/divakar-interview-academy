---
title: Queues, event streaming and asynchronous processing
slug: queues-event-streaming-and-asynchronous-processing
grade: Intermediate
priority: High
---

| | Message queue | Event stream (log) |
|---|---|---|
| Examples | RabbitMQ, Azure Service Bus, SQS | Kafka, Azure Event Hubs, Kinesis |
| Consumption | Message removed after processing; competing consumers | Messages kept for days; each consumer group tracks its offset; replay possible |
| Ordering | Per queue/session | Per partition |
| Use | Background jobs, commands, decoupling services | Analytics, event sourcing, IoT, activity tracking, CDC |

Benefits: **decoupling** (producer doesn't wait for the consumer), load levelling (absorb spikes), reliability (retry, dead-letter queue), fan-out (many subscribers). Design consumers to be idempotent (at-least-once delivery). Use the outbox pattern to publish events reliably with database changes.

### How it works

A queue lets a producer hand off work and move on. The API puts "send receipt for order 42" on a queue and returns in milliseconds; a worker picks it up and does the slow part. If the email provider is down, messages wait in the queue and are retried, and after several failures they go to a **dead-letter queue** for someone to inspect. If traffic spikes, the queue grows and workers catch up, instead of the API falling over.

An event stream is a durable, ordered log. Consumers read at their own pace and remember their position (offset), and a new consumer can start from the beginning to rebuild its data. Ordering is guaranteed only inside one partition, so events that must stay in order (all events for one order) share a partition key.

### Common mistakes

- Assuming each message is delivered exactly once. Plan for duplicates and make handlers idempotent.
- Using a queue for something the user is waiting for, then polling for the answer. If the user needs the result now, call the service directly.
- Ignoring the dead-letter queue until it holds 2 million messages.
- Putting huge payloads in messages. Store the file in blob storage and send its reference.

### Real-world example

When a customer uploads a video, the API stores the file in blob storage, writes a database row and publishes `VideoUploaded`. Separate consumers create thumbnails, transcode to several resolutions, scan for banned content and update search. Each scales on its own, and a failure in thumbnailing doesn't block transcoding.

### Try it yourself

1. Build a producer and a worker with Azure Service Bus, RabbitMQ or a `Channel<T>`, and make the worker fail every fifth message to see retries.
2. Make the worker idempotent by storing processed message ids.
3. Explain when you'd choose a queue and when an event stream for: order emails, website click tracking, nightly invoice generation.
