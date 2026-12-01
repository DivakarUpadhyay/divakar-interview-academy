---
title: Code review checklist
slug: code-review-checklist
grade: Intermediate
priority: High
---

1. **Correctness**: does it do what the ticket says? Edge cases (null, empty, large, concurrent)?
2. **Tests**: new behaviour covered? Bug fix has a regression test?
3. **Design**: SOLID, no duplication, right layer, no unnecessary abstraction.
4. **Readability**: names, function size, comments explain why.
5. **Performance**: N+1 queries, loading whole tables, blocking async, missing indexes.
6. **Security**: input validation, parameterised SQL, authorisation checks, no secrets in code, safe logging.
7. **Operability**: logging, metrics, config, migrations, backward compatibility.

Tone: comment on the code, not the person; ask questions ("What happens if X is null?"); mark nits as optional; approve when good enough.
