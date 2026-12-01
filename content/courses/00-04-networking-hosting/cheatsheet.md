## Request life cycle

URL → cache/HSTS → DNS → TCP (or QUIC) → TLS → HTTP request → CDN/WAF → load balancer → web server → app → DB → response → DOM/CSSOM → layout → paint.

## Layers

L7 HTTP/DNS · L4 TCP/UDP (ports) · L3 IP (routers) · L2 Ethernet/Wi-Fi (switches, MAC) · L1 physical. L4 vs L7 load balancing.

## Numbers to know

Ports 80/443/22/3389/1433/6379/53 · private ranges 10/8, 172.16/12, 192.168/16 · `/24` = 256 addresses · TLS 1.3 = 1 RTT · TTL 300 s before migrations.

## Hosting choices

Shared → VPS/VM (IaaS) → PaaS (App Service) → containers (Container Apps/AKS) → serverless (Functions); static SPA → Static Web Apps/CDN.

## Troubleshooting toolkit

`nslookup`/`dig` · `ping`/`tracert` · `Test-NetConnection -Port` · `curl -v` · DevTools Network timing · SSL Labs · IIS stdout log + Event Viewer · App Insights.
