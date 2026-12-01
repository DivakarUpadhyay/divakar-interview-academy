---
title: Undoing things: restore, reset, revert, reflog
slug: undoing-things-restore-reset-revert-reflog
grade: Intermediate
priority: High
---

| Situation | Command |
|---|---|
| Discard changes in a file | `git restore Program.cs` |
| Unstage a file | `git restore --staged Program.cs` |
| Fix the last commit message / add a forgotten file (not pushed) | `git commit --amend` |
| Undo last commit, keep changes staged | `git reset --soft HEAD~1` |
| Undo last commit, keep changes unstaged | `git reset HEAD~1` (mixed, default) |
| Throw away last commit and changes | `git reset --hard HEAD~1` (dangerous) |
| Undo a commit that is already pushed/shared | `git revert <sha>`: new commit that reverses it |
| "I lost a commit / branch" | `git reflog` → find the sha → `git switch -c rescue <sha>` |
| Put work aside | `git stash push -m "wip"` → `git stash list` → `git stash pop` |

**reset vs revert:** `reset` moves the branch pointer (rewrites history, only for local commits); `revert` adds a new commit (safe for shared history).
