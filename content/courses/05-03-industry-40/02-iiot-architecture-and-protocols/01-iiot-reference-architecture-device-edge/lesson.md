---
title: IIoT reference architecture: device, edge, cloud
slug: iiot-reference-architecture-device-edge-cloud
grade: Intermediate
priority: High
---

```text
Machines/PLCs ──OPC UA/Modbus──► Edge gateway (filter, buffer, compute) ──MQTT/AMQP/HTTPS──►
   Cloud ingestion (IoT Hub / Event Hubs / MQTT broker) ──► Stream processing (rules, aggregates)
     ├─► Hot path: real-time dashboards & alerts (SignalR, Grafana)
     ├─► Warm path: time-series store (ADX, InfluxDB, PI) for trends & OEE
     └─► Cold path: data lake / warehouse for ML and reporting
   MES / ERP / CMMS integrations ◄──► APIs and events
```

**Edge vs cloud:**

| Edge | Cloud |
|---|---|
| Millisecond-second decisions, works offline | Fleet-wide analytics, long-term storage, ML training |
| Protocol translation, filtering, compression | Integration across plants and with business systems |
| Store-and-forward when the link fails | Elastic scale, managed services |

**Design rules:** outbound-only connections from OT to cloud, device identity with certificates, buffering at the edge, source timestamps in UTC, data quality flags, a consistent naming model, and data contracts versioned like APIs.
