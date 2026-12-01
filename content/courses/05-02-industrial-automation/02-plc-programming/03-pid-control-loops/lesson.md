---
title: PID control loops
slug: pid-control-loops
grade: Intermediate
priority: Medium
---

**Closed-loop control:** measure the process variable (PV), compare with the setpoint (SP), and adjust the output (CV/MV) to reduce the error.

```text
SP ──►(+)──error──► PID ──CV──► valve/heater ──► process ──► PV
       ▲(−)                                                │
       └──────────────────── sensor ◄───────────────────────┘
```

| Term | Effect |
|---|---|
| P: proportional | Output proportional to current error; too high → oscillation; alone leaves steady-state offset |
| I: integral | Accumulates past error; removes offset; too much → overshoot, windup |
| D: derivative | Reacts to rate of change; damps overshoot; sensitive to noise |

Practicalities: anti-windup, bumpless transfer between manual and auto, output limits, filtering noisy signals, tuning methods (Ziegler–Nichols, step-response, auto-tune in the PLC). Examples: temperature of an oven, tank level, pressure, motor speed.
