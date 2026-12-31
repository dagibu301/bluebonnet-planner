# Where the data is stored

Everything is saved in the browser. Screens only know the contracts in `src/domain/ports.ts`, so it can move
elsewhere without touching them.

## Changing it

1. Create a folder in `src/infrastructure/`, for example `supabase/`.
2. Implement `PlannerRepositories` there (it is in `src/domain/ports.ts`).
3. Return it in `src/infrastructure/repositories.ts`.
4. Run it through `testRepositoryContract` to confirm it behaves like the others.

To bring the current data along: download a copy in Settings before the change and restore it afterwards.

If the shape of the stored data ever changes, bump `SCHEMA_VERSION` and add the step in
`src/infrastructure/local-storage/envelope.ts`. Backups have their own version in `src/application/backup.ts`.
