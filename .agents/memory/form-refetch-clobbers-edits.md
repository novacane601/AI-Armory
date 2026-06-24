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
