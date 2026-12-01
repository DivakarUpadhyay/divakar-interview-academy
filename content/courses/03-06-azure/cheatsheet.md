## Service map

| Need | Service |
|---|---|
| Web app/API | App Service |
| Serverless code | Functions (Flex Consumption, isolated worker) |
| Containers | Container Apps / AKS / ACI |
| VMs | Virtual Machines, VM Scale Sets |
| Relational DB | Azure SQL Database / Managed Instance |
| NoSQL | Cosmos DB |
| Files/objects | Blob Storage / Azure Files |
| Cache | Azure Managed Redis |
| Messages | Service Bus |
| Events | Event Grid |
| Streams | Event Hubs |
| Workflows | Logic Apps / Durable Functions |
| API gateway | API Management |
| Secrets | Key Vault |
| Config/flags | App Configuration |
| Identity | Entra ID, managed identities |
| Monitoring | Azure Monitor, Application Insights, Log Analytics (KQL) |
| Global entry | Front Door (+WAF, CDN) |
| IaC | Bicep / ARM / Terraform |

## Key numbers & terms

Storage redundancy: LRS · ZRS · GRS · RA-GRS · GZRS. Blob tiers: Hot · Cool (30d) · Cold (90d) · Archive (180d). Cosmos consistency: Strong · Bounded Staleness · **Session (default)** · Consistent Prefix · Eventual. Functions in-process model support ends 10 Nov 2026.

## CLI

```bash
az login
az account set -s <subscription>
az group create -n rg -l centralindia
az webapp up / az webapp deploy
az functionapp create
az keyvault secret set --vault-name kv -n Db --value "..."
az deployment group create -g rg -f main.bicep
azd up
```

## Well-Architected pillars

Reliability · Security · Cost Optimization · Operational Excellence · Performance Efficiency.

## Golden rules

Managed identity + `DefaultAzureCredential` · Key Vault · private endpoints · autoscale · deployment slots · IaC · Application Insights · tags + budgets · zones/multi-region for HA.
