---
name: Character Vault build process
description: How to build and serve the character-vault frontend artifact.
---

## Build command
```
PORT=5173 BASE_PATH=/api/app/ pnpm --filter @workspace/character-vault build
```
Then restart `artifacts/api-server: API Server` workflow (it serves the dist from `/api/app/`).

**Why:** The character-vault workflow (port 5173) is the Vite dev server. The API server (port 8080) serves the production build from `artifacts/character-vault/dist/public/`. Never restart the character-vault workflow manually — Replit manages it.

## Key constraints
- `@workspace/api-client-react` package.json exports `"." : "./src/index.ts"` — Vite resolves to TypeScript source directly, no separate compile step needed.
- Vite minifies production bundles, so function names won't appear in grep of the dist JS — check for property names (e.g. `typeId`) instead.
- Symbols minified in production; blank page = React crash, NOT missing bundle content.
