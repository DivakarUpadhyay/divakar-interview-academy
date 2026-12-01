---
title: Case study: chat / messaging system
slug: case-study-chat-messaging-system
grade: Advanced
priority: High
---

**Requirements:** 1:1 and group chat, online presence, delivery/read receipts, message history, push notifications when offline.

- **Connections:** WebSockets (SignalR in .NET) to chat servers; a connection registry (Redis) maps user → server.
- **Send flow:** sender → chat server → persist message (store sorted by conversation + time; wide-column DB or SQL partitioned by conversation) → look up recipient's server → deliver over its WebSocket; if offline → push notification service (APNs/FCM) via a queue.
- **Ordering:** per-conversation sequence numbers; client de-duplicates by message id.
- **Groups:** fan-out to members (small groups) or members pull (large channels).
- **Presence:** heartbeats with TTL in Redis; publish presence changes only to contacts.
- **Scale:** chat servers scale horizontally; a pub/sub backplane (Redis / Azure SignalR Service) routes messages between servers.

### How it works

Chat is about long-lived connections and ordering. Each client keeps a WebSocket open to one chat server, and a registry (often Redis) records which server each online user is connected to. Sending a message means: persist it first (so it is never lost), give it a sequence number within the conversation, then deliver it to every recipient's server, or to the push-notification service if the recipient is offline. Clients acknowledge receipt, which drives the "delivered" and "read" ticks.

Messages are stored by conversation and time because the main query is "the latest 50 messages in this chat", which a wide-column store or a partitioned SQL table answers well.

### Common mistakes

- Ordering messages by the client's clock. Phones have wrong clocks; use a server-assigned sequence per conversation.
- Delivering before persisting, so a crash loses messages the sender thinks were sent.
- Sending presence updates ("online", "typing") to everyone. Send them only to people who have that chat open.
- Treating a 50,000-member channel like a 5-person group. Large channels need pull or broadcast fan-out, not one write per member.

### Real-world example

A customer support chat in a banking app uses SignalR with Azure SignalR Service, so the app servers don't hold connections themselves. Messages are written to SQL partitioned by conversation, agents get new chats through a queue, and when the customer closes the app, the next reply arrives as a push notification. When an app server restarts, clients reconnect automatically and fetch messages after their last sequence number.

### Try it yourself

1. Build a two-user chat with SignalR and store messages with a per-conversation sequence number.
2. Make the client fetch missed messages after reconnecting, using the last sequence it saw.
3. Estimate storage per year for 10 million users sending 40 messages a day of 100 bytes each.
