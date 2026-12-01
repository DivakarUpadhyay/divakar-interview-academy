---
title: Azure Artifacts and Test Plans
slug: azure-artifacts-and-test-plans
grade: Basic
priority: Medium
---

- **Artifacts** feeds host NuGet/npm/Maven/Python/Universal packages, with upstream sources (cache nuget.org/npmjs), views (`@local`, `@prerelease`, `@release`), retention policies. Authenticate in pipelines with `NuGetAuthenticate@1`.
- **Test Plans**: test plans → suites (static, requirement-based, query-based) → test cases with steps; manual test runner, exploratory testing (Test & Feedback extension), traceability to requirements; automated tests can be associated with test cases.
