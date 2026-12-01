---
title: Infrastructure as Code in pipelines
slug: infrastructure-as-code-in-pipelines
grade: Intermediate
priority: Medium
---

```yaml
- task: AzureCLI@2
  inputs:
    azureSubscription: sc-shop-prod
    scriptType: bash
    scriptLocation: inlineScript
    inlineScript: |
      az deployment group what-if -g rg-shop-prod -f infra/main.bicep -p env=prod
      az deployment group create  -g rg-shop-prod -f infra/main.bicep -p env=prod
```

- **Bicep** (Azure-native, compiles to ARM JSON), ARM templates, Terraform (multi-cloud, state file in Azure Storage with locking), Pulumi.
- Practices: plan/what-if on PR, apply after approval, store state securely, use modules, separate environments by parameters, detect drift.
