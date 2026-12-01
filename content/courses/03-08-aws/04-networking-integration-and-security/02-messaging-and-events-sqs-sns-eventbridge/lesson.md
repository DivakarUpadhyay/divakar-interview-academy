---
title: Messaging and events: SQS, SNS, EventBridge, Kinesis and Step Functions
slug: messaging-and-events-sqs-sns-eventbridge-kinesis-and-step-functions
grade: Intermediate
priority: High
---

| Service | Pattern | Use |
|---|---|---|
| **SQS** | Queue (standard: at-least-once, best-effort order; FIFO: exactly-once processing, ordered) | Decouple services, background jobs, buffering |
| **SNS** | Pub/sub topic → many subscribers (SQS, Lambda, HTTP, email, SMS) | Fan-out notifications |
| **EventBridge** | Event bus with rules routing events (AWS services, SaaS, your apps), scheduler | Event-driven architectures, cron jobs |
| **Kinesis Data Streams** / MSK | Ordered, replayable streams | Clickstreams, IoT telemetry, analytics |
| **Step Functions** | Workflow/state machine orchestration | Sagas, multi-step processes with retries |

```csharp
var sqs = new AmazonSQSClient();
await sqs.SendMessageAsync(queueUrl, JsonSerializer.Serialize(new OrderPlaced(orderId)));
var resp = await sqs.ReceiveMessageAsync(new ReceiveMessageRequest { QueueUrl = queueUrl, MaxNumberOfMessages = 10, WaitTimeSeconds = 20 });   // long polling
foreach (var m in resp.Messages)
{
    await HandleAsync(m.Body);                                  // idempotent handler
    await sqs.DeleteMessageAsync(queueUrl, m.ReceiptHandle);    // delete only after success; otherwise it reappears after the visibility timeout
}
```

Dead-letter queues capture messages that fail repeatedly (`maxReceiveCount`).
