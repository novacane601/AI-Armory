---
name: Founder Character feature
description: How the protected "Founder Character" works in Character Vault and the name-matching gotcha behind it
---

The Character Vault app has no auth (shared DB), so the "Founder Character" (Maurice A. Collins) is just a single protected row flagged by the `isFounder` boolean column, not a per-user concept.

Invariant: exactly ONE founder, canonically named "Maurice A. Collins". Enforced at server startup by an idempotent, self-healing seed that demotes extra founders, restores the canonical name, and promotes-by-name or creates one if none exists. Delete route returns 403 for founders; update route locks the founder's name + isFounder; duplicate route forces isFounder=false; list route pins founders first.

**Why:** The first seed version matched existing characters with `ilike(name, "Maurice A. Collins")` and exited on the first `isFounder` row found. A pre-existing user record was named `"Maurice A. Collins "` (trailing space), so the exact match missed it and a DUPLICATE founder was created. The shared no-auth model also means any user can edit/rename via the API, so a "set once" seed cannot keep the invariant.

**How to apply:** When matching user-entered character names, always `.trim().toLowerCase()` — user rows can carry trailing/leading whitespace and inconsistent casing. For any "must exist / single instance" seed in this app, make startup self-healing (repair drift) rather than short-circuiting on first match, because there is no auth to prevent later edits.
