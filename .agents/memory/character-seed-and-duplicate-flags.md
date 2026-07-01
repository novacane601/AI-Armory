---
name: Character default-type seeding + duplicate flag inheritance
description: Two recurring gotchas when extending the character-vault types seed and the duplicate/clone endpoint
---

## Default type seeding must be idempotent, not "seed only when empty"
`ensureDefaultTypes` (api-server routes/types-tags.ts) originally inserted DEFAULT_TYPES only when ZERO default types existed. That means any category later added to the DEFAULT_TYPES array is NEVER seeded on existing databases (the guard sees rows and skips).

**Fix/pattern:** insert the full DEFAULT_TYPES list with `.onConflictDoNothing()` (the type `name` is unique) so newly-added defaults get seeded without duplicating existing rows.

**How to apply:** whenever you add a new item to a "defaults" seed list, make sure the seeder upserts by unique key rather than gating on "table non-empty".

## Duplicate/clone copies ...rest — reset special boolean flags explicitly
`POST /characters/:id/duplicate` spreads `{ ...rest }` from the source row, so every boolean flag on the characters table is inherited by the copy. It explicitly overrides `isFounder: false` and `isFavorite: false`.

**How to apply:** any new "special state" boolean added to `charactersTable` (protected/pinned/featured/etc.) must be explicitly reset in the duplicate route's `.values({...})`, or clones silently inherit it. A code review flagged the pinned-state inheritance.
