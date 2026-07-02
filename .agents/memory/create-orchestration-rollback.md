---
name: Client create orchestration rollback
description: Multi-step client-side create flows must roll back the parent record if a required child step fails
---

When a client-side create flow persists a parent record and then attaches a
**required** child in follow-up requests (e.g. create character → attach an
"official" reference image), a failure on the child step leaves the parent in a
broken-for-downstream state while the UI reports "creation failed".

**Rule:** wrap the required child-attach step in its own try/catch; on failure,
best-effort delete the just-created parent, then re-throw so the outer error
handler shows the failure. Only show the success toast after all required steps
confirm.

**Why:** in AI Armory, image generation returns 400 when a character has no
official image. A half-created character (profileImageUrl set, zero official
images) is permanently broken for generation yet the user was told it failed —
so they never revisit it. Rollback makes the "failed" message truthful.

**How to apply:** any orchestration of the form `create parent → attach required
child(ren) → best-effort enrichment`. Best-effort steps (e.g. auto Visual DNA via
describe) stay in their own swallowing try/catch and must NOT trigger rollback.
Also add an early `if (submitting || isSaving) return;` guard at the top of the
submit handler — button-disabling alone doesn't prevent rapid double-submits of
an async flow.
