---
name: Founder Character feature
description: How the protected "Founder Character" works in Character Vault and the name-matching gotcha behind it
---

The Character Vault app has no auth (shared DB), so the "Founder Character" (Maurice A. Collins) is just a single protected row flagged by the `isFounder` boolean column, not a per-user concept.

Invariant: exactly ONE founder (the `isFounder` row). The founder's NAME is user-editable (renames persist) — only its founder STATUS is locked. Enforced at server startup by an idempotent, self-healing seed that demotes extra founders and promotes-by-name or creates one if none exists. The seed seeds the default name "Maurice A. Collins" only when creating from scratch; it does NOT restore/overwrite the name on later restarts (so user renames survive). Delete route returns 403 for founders; update route locks only isFounder (not name); duplicate route forces isFounder=false; list route pins founders first.

**Renameable-founder gotcha:** the seed's "no founder exists" branch still promotes a character matching the default name "Maurice A. Collins" — but only runs when there are zero `isFounder` rows. As long as the single founder keeps its flag, a rename to anything (e.g. "Maurice") is left untouched across restarts.

**Why:** The first seed version matched existing characters with `ilike(name, "Maurice A. Collins")` and exited on the first `isFounder` row found. A pre-existing user record was named `"Maurice A. Collins "` (trailing space), so the exact match missed it and a DUPLICATE founder was created. The shared no-auth model also means any user can edit/rename via the API, so a "set once" seed cannot keep the invariant.

**How to apply:** When matching user-entered character names, always `.trim().toLowerCase()` — user rows can carry trailing/leading whitespace and inconsistent casing. For any "must exist / single instance" seed in this app, make startup self-healing (repair drift) rather than short-circuiting on first match, because there is no auth to prevent later edits.

## Detecting `is_founder` prod schema drift
The `is_founder` column was added to dev after a publish, so production lagged: editing a regular character worked but editing the Founder (the only PATCH path that writes `is_founder`) returned 500 in prod. Fix = **republish** (Replit's publish flow diffs dev→prod and adds the column); never run DDL/migration scripts against prod.

**Diagnostic trick:** `serializeCharacter` spreads every row column (`...c`), so if a field like `isFounder` is ABSENT from the live prod `/api/characters` JSON response, that column does not exist in the deployed prod schema/build. The live response shape is a more reliable drift signal than second-guessing the read replica.

