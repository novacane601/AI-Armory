---
name: Adding a column to the characters entity
description: Every place that must change when adding a new field to the characters table, including an easy-to-miss create-route allowlist.
---

Adding a new persisted field to a character requires changes in several places that are NOT all symmetric:

1. `lib/db/src/schema/characters.ts` — add the column; then rebuild declarations (`npx tsc -b lib/db`) and push (`pnpm --filter @workspace/db run push`).
2. `lib/api-spec/openapi.yaml` — add the field to FOUR schemas: `Character`, `CharacterDetail` (both outputs, nullable `["string","null"]`), `CharacterInput`, `CharacterUpdate` (inputs, plain `string`). Then regen: `pnpm --filter @workspace/api-spec run codegen`.
3. Backend routes in `artifacts/api-server/src/routes/characters.ts`:
   - **PATCH `/characters/:id` spreads `...characterFields`**, so updates persist automatically.
   - **POST `/characters` uses an EXPLICIT column allowlist** in `.values({...})` — new columns are silently dropped on create unless added here too. This asymmetry is the easy-to-miss bug.
   - `serializeCharacter` spreads `...c`, so outputs include new columns automatically.

**Why:** A field added only to the OpenAPI `CharacterInput` + DB + PATCH will appear to work (edit/save on existing records) but be dropped on create, producing a contract mismatch a code review caught.

**How to apply:** When adding any character field, grep the POST `/characters` insert and add the field there alongside the others (`body.x ?? null`), not just rely on the PATCH spread.
