---
name: Drizzle push TTY prompt on drop+add, and usage/view tracking pattern
description: Why db push can hang non-interactively, and how frequency-of-use tracking is implemented safely
---

## `pnpm --filter @workspace/db run push` fails with "Interactive prompts require a TTY"
When a schema change DROPS a column and ADDs new column(s) in the same push, drizzle-kit cannot tell whether the new column is a *rename* of the dropped one, so it opens an interactive rename-vs-add prompt. In this non-interactive shell that throws `Interactive prompts require a TTY`.

**Fix/pattern:** apply the DDL directly instead (idempotent, deterministic, matches the edited schema), e.g. via `executeSql` in code execution:
`ALTER TABLE ... DROP COLUMN IF EXISTS x; DROP TYPE IF EXISTS <enum>; ALTER TABLE ... ADD COLUMN IF NOT EXISTS y ...`. Then the schema file and DB agree and future clean pushes are no-ops. `--force` only skips the data-loss confirmation, not the rename prompt.

## Frequency-of-use ordering (roster auto-sort)
Characters sort founder → favorite → `usageCount` desc → `lastUsedAt` desc → `updatedAt` desc. Founder and favorites are manual pins that override the automatic frequency order.

**Use tracking** = `POST /characters/:id/use` (operationId recordCharacterUse, 204), fired once when the character detail page mounts.
- **Increment atomically** with `usageCount = sql\`${col} + 1\`` — never read-then-write, which loses counts under concurrency.
- Do NOT bump `updatedAt` on use (usage is not an edit).
- Client dedupe uses a **module-scoped** `Map<id, timestamp>` with a short time window (not a component-local ref): a ref is recreated on React strict-mode remount and fails to dedupe the dev double-mount, while a module-scoped map survives it yet still lets genuine later revisits count.

**Why:** both the non-atomic increment and the instance-local ref were flagged by architect review as correctness bugs.
