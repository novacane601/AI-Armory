---
name: Character Vault build/serve architecture
description: How the character-vault frontend is served (dev + prod) and the base-path rule that must hold.
---

## Architecture (current)
- Frontend (`@workspace/character-vault`) is served at **`/vault/`** in BOTH dev and prod.
  - Dev: the character-vault workflow (port 5173) is the Vite dev server with HMR; preview path is `/vault/`. Edits hot-reload — no manual rebuild needed.
  - Prod: static deployment of `dist/public` at `/vault/` (artifact.toml `services.production` serve=static, rewrite `/*`→`/index.html` for deep links).
- API server (`@workspace/api-server`, port 8080) serves **only** `/api/*`. It no longer serves the SPA. API calls from the frontend are origin-relative `/api/...` (the generated client's `setBaseUrl` is never called, so `_baseUrl` is null) — independent of the frontend base path.

## The base-path rule (critical)
`BASE_PATH` (artifact.toml `[services.env]`) drives vite `base`, which bakes into the bundle as `import.meta.env.BASE_URL`, which `App.tsx` uses as the wouter `<Router base>`. **`BASE_PATH` MUST equal the path the app is served at (`/vault/`).**

**Why:** A mismatch (e.g. built with `/api/app/` but served at `/vault/`) makes the router base never match the browser URL → no route matches → the Layout/nav renders but content below is BLANK. This caused a production-only blank page (assets still loaded, so it wasn't obvious). Keep `previewPath`, `BASE_PATH`, and the service `paths` all on `/vault/`.

## Prod build command (matches what deployment runs)
```
PORT=5173 BASE_PATH=/vault/ pnpm --filter @workspace/character-vault build
```
Verify: `dist/public/index.html` should reference `/vault/assets/...`.

## Editing character data programmatically
- The api-server is NOT routed at `$REPLIT_DEV_DOMAIN/api/...` from the shell (curl returns 000) — only the browser reaches `/api` via the in-app proxy. To mutate character data from the shell/sandbox, use the DB directly (`executeSql`), not curl against the dev domain.
- Image/master prompts are built FROM the character fields at read/generate time (client `buildAutoPrompt` + server `buildMasterPrompt`), so updating source fields like `consistent_features` is enough for them to flow into all generated prompts — no separate prompt regeneration needed.

## Key constraints
- `@workspace/api-client-react` exports `"." : "./src/index.ts"` — Vite resolves TS source directly, no separate compile.
- Vite minifies prod bundles; function names won't appear in grep of dist JS — check property names instead. Blank page = React crash or routing mismatch, NOT missing bundle content.
- A frontend base-path/config change requires a **re-publish** for production to pick it up.
