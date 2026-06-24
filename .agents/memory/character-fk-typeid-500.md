---
name: Character UPDATE type_id FK 500
description: Why editing a character can 500 on type_id, and how to diagnose uncaught route errors in this api-server
---

# Character UPDATE / type_id foreign-key 500s

Editing a character via PATCH /api/characters/:id can fail with HTTP 500 when the
request sets `type_id` to an id that does not exist in `character_types` (FK
violation). The form's type dropdown is fed by GET /api/character-types; a stale
or removed id (cached client state) is the usual trigger. Valid ids and null
always work.

**Rule:** any route that writes a FK column (e.g. `type_id`) must validate the id
exists before the DB write (return 4xx) AND wrap DB work in try/catch.

**Why:** this api-server (Express 5 + Drizzle) has no custom error middleware, so
an unhandled rejection in an async handler goes to Express's default handler —
generic "Internal Server Error" in prod, full Drizzle SQL stack only in dev. The
error is NOT written to stdout, so it never appears in deployment logs (searches
for "Failed query" return nothing).

**How to diagnose an uncaught 500 here:** you cannot rely on deployment logs.
Reproduce the failing request against the DEV server (localhost:80) — the dev
error page exposes the complete `Failed query: ... params: ...` Drizzle message,
which pinpoints the column/value. Add console.error in a catch so future failures
do reach the logs.
