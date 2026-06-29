---
name: Adding a new DB-backed entity end-to-end
description: The ordered cross-package steps to add a new entity (table + REST endpoints + typed client) in this monorepo, plus the easy-to-miss api-server restart.
---

To add a new persisted entity (e.g. a `feedback` table with REST endpoints and a
typed React-Query client), touch these layers in order:

1. **DB schema** — new file in `lib/db/src/schema/<entity>.ts`, then add
   `export * from "./<entity>"` to `lib/db/src/schema/index.ts`. Tables are
   re-exported from `@workspace/db` (its index does `export * from "./schema"`),
   so routes import `{ db, <entity>Table } from "@workspace/db"`.
2. **Apply schema**: `npx tsc -b lib/db` then `pnpm --filter @workspace/db run push`
   (drizzle-kit push; non-interactive for a brand-new table).
3. **API route** — `artifacts/api-server/src/routes/<entity>.ts` (Router with a
   `serialize` that `.toISOString()`s timestamps), then import + `router.use(...)`
   it in `artifacts/api-server/src/routes/index.ts`.
4. **OpenAPI** — add paths + schemas to `lib/api-spec/openapi.yaml`, then
   `pnpm --filter @workspace/api-spec run codegen` (orval → generates hooks in
   `@workspace/api-client-react` and zod in `@workspace/api-zod`, and runs
   `typecheck:libs`). operationId `createX`/`listX` → `useCreateX`/`useListX`.
   Orval mutation variables are `{ data: XInput }`.

**Restart gotcha (non-obvious):** the api-server dev workflow runs
`build && start` (esbuild bundle, NOT watch mode). Editing any api-server route
does nothing until you `restart_workflow` "artifacts/api-server: API Server".
The frontend (Vite) hot-reloads and needs no restart.

**Testing from shell:** the api-server is reachable at `localhost:8080/api/...`
(curl works there). It is NOT reachable via `$REPLIT_DEV_DOMAIN/api/...` from the
shell — only the browser proxies to `/api`.

**Contract consistency:** if a route requires "at least one field", encode it in
the input schema (`minProperties: 1` + per-field `minLength: 1`) so the OpenAPI
spec matches the server's 400 behavior, and have the client send only non-empty
fields. A code review flags spec-vs-route mismatches here.
