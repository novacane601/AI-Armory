---
name: Refetch-on-focus clobbers in-progress form edits
description: Why edit-form useEffects that hydrate from a React Query object silently revert user edits, and how to guard against it
---

# Refetch-on-focus clobbers in-progress form edits

A form-hydration `useEffect` with deps `[queryData]` that calls `setForm(...)` whenever
the query object changes will silently revert user edits. React Query's default
`refetchOnWindowFocus` produces a NEW object reference on every refetch (even when the
data is identical), re-running the effect and overwriting local form state.

**Trigger seen in practice:** clicking a file-upload button opens the OS file picker,
which blurs the window; selecting a file refocuses it → refetch fires → form resets →
the freshly uploaded `profileImageUrl` is clobbered → save persists the OLD value.
Symptom looked like "profile image won't persist," but backend PATCH, unique upload
URLs, and cache invalidation were all correct — the bug was purely client form state.

**Fix:** hydrate the form ONCE per entity, keyed on a stable id, not on the query object:
```ts
const initializedIdRef = useRef<number | null>(null);
useEffect(() => {
  if (data && initializedIdRef.current !== data.id) {
    initializedIdRef.current = data.id;
    setForm({ /* ... */ });
  }
}, [data]);
```
Keying on `id` still re-inits when navigating entity→entity (id changes).

**Why:** background refetches must not own user-editable state; the server snapshot is
only the initial seed, not a continuous source of truth for an open edit form.

**How to apply:** any edit form that seeds local state from a fetched object — guard the
hydration so it runs once per record, or disable refetchOnWindowFocus for that query.

## Second cause of the same symptom: Save races ahead of an in-flight upload

Even with hydration fixed, "new photo won't persist" can recur if the Submit button is
only gated on the save mutation's pending state and NOT on the upload's in-flight state.
A user (especially on touch) can tap Save before the async `uploadFile` resolves, so the
form still holds the OLD `profileImageUrl` and PATCH persists the stale value.

**Fix:** gate submit on the upload state too — disable Save (and early-return in the
submit handler) while `isUploading` is true. Two-step presigned uploads are async; the
form must not submit until the new URL is actually in form state.

**Why:** the two failure modes look identical from the outside ("image didn't save") but
have different causes — always rule out BOTH the refetch clobber and the save/upload race.
