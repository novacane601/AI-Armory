---
name: Feature removal — openapi orphan schemas
description: When removing a feature, request/response body schemas not named after the feature get missed by a name-based grep sweep
---

When removing a whole feature (paths + tags + schemas) from `lib/api-spec/openapi.yaml`, a `rg <feature-name>` sweep will NOT catch request/response body schemas whose names don't contain the feature word.

**Example:** removing "Projects" left `AssignCharacterBody` (an `{ characterId }` body used only by the project-assignment endpoint) behind — its name mentions "Character", not "Project", so `rg -i project` reported clean while the schema (and its generated `api-client-react` / `api-zod` types) survived.

**Why:** orval regenerates a type for every `components.schemas.*` entry regardless of whether any path still references it, so orphaned schemas silently persist in generated clients.

**How to apply:** after deleting a feature's paths, scan the deleted path bodies for any `$ref` to schemas and delete those schemas too. Then confirm with a grep of the *generated* output (`lib/api-client-react/src`, `lib/api-zod/src`), not just the spec. A code review pass caught this; don't rely on name-based grep alone.
