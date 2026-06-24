---
name: Silent disabled submit buttons
description: Disabling a submit button on validation state makes clicks a no-op with no feedback — surface validation instead
---

A submit `<Button>` disabled on a validation condition (e.g. `disabled={... || !form.name.trim()}`) produces the "I click Save and nothing happens" bug: no spinner, no toast, no navigation, because the click never fires the handler.

**Why:** users cannot tell whether the app is broken or they did something wrong; a disabled button gives zero explanation.

**How to apply:** keep submit buttons disabled only for transient busy states (saving, uploading). For field validation, let the click through and surface the problem — native HTML `required` (catches truly-empty) plus an explicit toast in the submit handler for whitespace-only / other rules. Always pair a save success with a confirmation toast, not just a navigation, so feedback is unambiguous. Applies to character-vault `character-form.tsx` and any similar forms in this repo.
