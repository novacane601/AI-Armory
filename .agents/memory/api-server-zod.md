---
name: API server zod imports
description: esbuild in api-server cannot resolve zod directly — use plain JS or @workspace/api-zod
---

The api-server build uses esbuild to bundle everything. `zod` and `zod/v4` are not listed as externals and are not direct dependencies of `@workspace/api-server`, so esbuild fails with "Could not resolve zod".

**Rule:** Never `import { z } from "zod"` or `import { z } from "zod/v4"` directly inside `artifacts/api-server/src/`. Instead:
- Use generated Zod schemas from `@workspace/api-zod` (which bundles fine)
- Or do plain JS validation (typeof checks, Number.isInteger, etc.)

**Why:** api-server package.json only lists `@workspace/api-zod` as a dependency, not `zod` itself. The workspace catalog has zod but esbuild can't find it without a proper node_modules entry in api-server.

**How to apply:** Any new route file in api-server/src/routes/ should avoid direct zod imports.
