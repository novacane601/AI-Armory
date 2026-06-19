---
name: Character Vault frontend serving workaround
description: The character-vault Vite workflow couldn't be detected by the platform's port check; frontend is served as static files from the API server instead.
---

## Problem
The `artifacts/character-vault` artifact has a non-standard id (`artifacts/character-vault` instead of a UUID). The Replit platform proxy routing was never properly registered for this artifact, causing the workflow runner to always report "didn't open port" even though Vite starts correctly and serves HTTP 200.

## Solution
Build the React app as static files with `BASE_PATH=/api/app/` and serve them from the Express API server. The API server's workflow is healthy and properly registered.

Key changes:
- `artifacts/api-server/src/app.ts` — added `express.static` for `/api/app` and SPA catch-all at `/api/app/{*splat}`
- `artifacts/character-vault/src/index.css` — removed `dark` from `@apply` in body rule (invalid in Tailwind v4)
- `artifacts/character-vault/vite.config.ts` — stripped Replit plugins that caused Vite to crash silently after printing "ready"
- character-vault artifact `previewPath = "/api/app/"` with `paths = ["/vault/"]` so it appears in the dropdown but doesn't conflict with the API server's `/api` prefix

**Why:**
- Platform port detection for artifact-managed workflows checks via the proxy, not directly on localhost
- The non-standard artifact ID meant the proxy routing was never registered → circular dependency
- Replit plugins (`@replit/vite-plugin-dev-banner`, `@replit/vite-plugin-runtime-error-modal`) caused Vite to crash silently immediately after printing "ready"

**How to apply:**
- After any frontend code changes: run `PORT=5173 BASE_PATH=/api/app/ pnpm --filter @workspace/character-vault build` and restart the API server
- Do NOT attempt to restart the `artifacts/character-vault: web` workflow — it will never succeed due to the proxy registration issue
- Express 5 requires named wildcards: use `/{*splat}` not `/*`
