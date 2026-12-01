---
title: Code-first vs database-first and migrations
slug: code-first-vs-database-first-and-migrations
grade: Basic
priority: High
---

```bash
dotnet tool install --global dotnet-ef
dotnet add package Microsoft.EntityFrameworkCore.SqlServer
dotnet add package Microsoft.EntityFrameworkCore.Design

dotnet ef migrations add InitialCreate          # creates Migrations/xxxx_InitialCreate.cs + model snapshot
dotnet ef database update                       # applies pending migrations (__EFMigrationsHistory table)
dotnet ef migrations remove                     # removes the last, unapplied migration
dotnet ef migrations script --idempotent -o deploy.sql   # SQL for DBAs / pipelines
dotnet ef migrations bundle --self-contained    # executable that applies migrations (CI/CD)

### How it works

A migration is a snapshot of the difference between your model now and your model at the last migration. When you run `migrations add`, EF compares your classes with the `ModelSnapshot.cs` file and writes C# that would move the database from the old shape to the new one. `database update` runs the pending migrations in order and records each one in the `__EFMigrationsHistory` table, so it never runs the same migration twice.

Database-first works the other way round. The database already exists, often owned by a DBA team, and `dbcontext scaffold` reads its schema and writes the classes. You can re-scaffold after the schema changes, but anything you edited in the generated classes is overwritten, so put your own code in partial classes.

### Common mistakes

- Renaming a property and trusting the generated migration. EF may write `DropColumn` plus `AddColumn`, which deletes the data. Change it to `RenameColumn` by hand.
- Editing a migration that has already been applied somewhere. Add a new migration instead.
- Calling `Database.Migrate()` at startup in an app that runs on several servers. Two instances can try to migrate at the same time.

### Real-world example

A common team setup: developers add migrations locally and commit them with the code change. The build pipeline runs `dotnet ef migrations script --idempotent` and a DBA or the release pipeline applies that script before the new version of the app is deployed. The script is safe to run twice because it checks the history table.

### Try it yourself

1. Create a migration for a `Customer` table, apply it, then add a `Phone` column with a second migration.
2. Rename `Phone` to `PhoneNumber`, look at the generated code, and fix it to use `RenameColumn`.
3. Generate an idempotent script and read it. Find the `IF NOT EXISTS` checks against `__EFMigrationsHistory`.

# database-first (scaffold)
dotnet ef dbcontext scaffold "Server=.;Database=Legacy;Trusted_Connection=True;TrustServerCertificate=True" \
    Microsoft.EntityFrameworkCore.SqlServer -o Models --context LegacyContext
```

- Migrations are C# classes with `Up()` and `Down()`; review them: renames may be generated as drop + add (data loss).
- In production prefer **idempotent scripts or bundles** applied by the pipeline over `Database.Migrate()` at app start (race conditions with multiple instances, permissions).
