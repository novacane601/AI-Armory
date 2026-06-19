---
name: Orval split mode duplicate exports
description: Inline request body schemas in OpenAPI paths cause TS2308 duplicate export errors in api-zod.
---

## Rule
Never use inline schemas for request bodies in the OpenAPI spec. Always use a named `$ref` pointing to a schema defined in `components/schemas`.

**Why:** Orval in `mode: "split"` generates two artifacts for inline body schemas:
1. A Zod validator `const` in `generated/api.ts` (named after the operationId, e.g. `AddCharacterToProjectBody`)
2. A TypeScript `type` alias in `generated/types/<name>.ts`

The `api-zod/src/index.ts` re-exports both with `export *`. TypeScript 5.9 throws `TS2308` when two `export *` statements both export the same identifier — even if one is a value and one is a type.

**How to apply:** For any POST/PATCH endpoint, define the body schema in `components/schemas` with a descriptive name (e.g. `AssignCharacterBody`), then reference it as `$ref: '#/components/schemas/AssignCharacterBody'` in the path's `requestBody`. This causes orval to generate only a TypeScript interface in `types/`, not a duplicate Zod const.
