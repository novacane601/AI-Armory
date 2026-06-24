---
name: Invalidate derived queries on mutation
description: Mutating a record must invalidate every server-derived cache entry built from it, not just the base record query
---

The character detail page showed stale data after an edit because the server-generated **master prompt** (`GET /api/characters/:id/master-prompt`, built from the character's fields) is a *separate* React Query cache entry. The edit form invalidated only `getCharacter` + `listCharacters`, so the master-prompt block kept rendering the old name until its `staleTime` (30s) expired.

**Why:** any value computed server-side from a record (generated prompts, summaries, stats) lives under its own query key. Invalidating the base record does not touch those derived keys.

**How to apply:** when a mutation changes a record, invalidate *all* views derived from it. For character edits in `character-vault`, that means at minimum `getGetMasterPromptQueryKey(id)` and `getGetCharacterStatsQueryKey()` alongside `getGetCharacterQueryKey(id)` + `getListCharactersQueryKey()`. Independent sub-records the edit does not touch (voice profile, prompts, events, relationships, images) do not need invalidation. Note: the founder character's name is locked server-side, so editing its name is a no-op by design — don't use it as a test subject.
