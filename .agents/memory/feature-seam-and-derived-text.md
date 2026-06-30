---
name: Architect-for-later seam + editable derived text patterns
description: Two reusable patterns used in character-vault — a generation provider seam for "integrate an external API later", and a dirty-flag for editable auto-composed text.
---

## Provider-not-configured seam ("architect so X can be integrated later")
When a feature's external integration is deferred, build a real seam, not a fake:
- A dedicated lib module owns the enums, request/response types, and a single
  async `generateX()` function that throws a typed `XProviderNotConfiguredError`
  (with a `code` like `provider_not_configured` and a user-facing message).
- The route validates input, calls the seam, and translates the typed error into
  a **503** `{status, message}` (semantically correct: service unavailable). The
  OpenAPI documents both the future 201 success shape and the current 503 status
  shape so the generated client/types are ready.
- **Why:** fails loudly + honestly now (no placeholder data), and the later
  integration is a one-function change with the contract already locked.
- **How to apply:** frontend reads `error.status === 503 && error.data.message`
  (orval `ApiError` exposes `.status` and `.data`) and shows the message inline.

## Editable auto-composed text (live preview that must not clobber edits)
For a textarea whose value is auto-derived from other inputs (options, profile)
but is also user-editable before submit:
- Track an `isDirty` flag. The recompute `useEffect` early-returns when dirty, so
  changing the source inputs live-updates the text ONLY until the user edits it.
- The textarea's onChange sets the value AND `isDirty=true`. An explicit **Reset**
  clears dirty and recomposes. Show a small "Auto-composed / Manual edits" status.
- **Why:** a plain recompute effect silently discards user edits when any input
  changes — a code-review red flag for "editable" fields. (Sibling of the
  "hydrate once per id" rule in form-refetch-clobbers-edits.md.)
