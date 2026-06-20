---
name: api-server externalized deps must be direct deps
description: Why runtime ERR_MODULE_NOT_FOUND happens for packages used only transitively in api-server
---

The api-server `build.mjs` esbuild config externalizes whole scopes/packages (e.g. `@google/*`, `@aws-sdk/*`, `sharp`, `playwright`, many native/unbundleable libs). Externalized packages are NOT bundled, so they must be resolvable from `artifacts/api-server/node_modules` at runtime.

**Rule:** Any externalized package that api-server imports (even indirectly through a workspace lib like `@workspace/integrations-gemini-ai`) must be added as a **direct** dependency in `artifacts/api-server/package.json`. pnpm's strict node_modules does not expose a workspace lib's transitive deps to api-server.

**Why:** Adding `@workspace/integrations-gemini-ai` (which depends on `@google/genai`) was not enough — the bundle kept `@google/genai` external, and at runtime node threw `ERR_MODULE_NOT_FOUND: Cannot find package '@google/genai'`. Fix was adding `@google/genai` directly to api-server deps + `pnpm install`.

**How to apply:** If a new server feature pulls in any package matching the `external` list in `artifacts/api-server/build.mjs`, declare it directly in api-server's package.json, don't rely on transitive resolution.
