---
title: Git workflow and pull requests
slug: git-workflow-and-pull-requests
grade: Basic
priority: High
---

```bash
git switch -c feature/1234-export-csv
git add -p                       # stage hunks deliberately
git commit -m "Add CSV exporter for monthly report (#1234)"
git fetch origin && git rebase origin/main
git push -u origin feature/1234-export-csv
# open PR → CI runs → review → squash merge
```

- Branching models: **trunk-based** (short-lived branches, feature flags, common with CI/CD) vs GitFlow (develop/release/hotfix branches, heavier).
- `merge` keeps history with a merge commit; `rebase` rewrites your commits on top of the target for a linear history (never rebase shared branches).
- Good PRs: small (< ~400 lines), one purpose, description with why + how to test, screenshots for UI.
- Resolve conflicts locally, re-run tests.
