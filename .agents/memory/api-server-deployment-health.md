---
name: api-server deployment health check
description: Why the production deployment health check failed and the two fixes that keep it passing.
---

## The deployment liveness probe targets the API base path, not /healthz
Replit's deployment probe for the api-server hits its `previewPath`/service path **`/api`** (the root), not the configured startup path `/api/healthz`. The Express router is mounted at `app.use("/api", router)`, so the router's **root route `/` must return 2xx**, otherwise `GET /api` is a 404 (dev) / 500 (prod), the probe never succeeds, and the platform recycles the artifact in a restart loop (recurring `healthcheck /api returned status 500` + `signal: terminated`).

**Fix:** the health router handles `router.get(["/", "/healthz"], ...)`.

**How to apply:** any runnable api artifact whose `previewPath` is a path prefix must answer 2xx at that exact prefix root, not only at a sub-path.

## pg Pool needs an 'error' handler or the process crashes
A `pg` `Pool` with no `'error'` listener will crash the Node process (`exit status 1`) when the database terminates an idle connection (seen as `terminating connection due to administrator command` → `Emitted 'error' event on BoundPool`). Attach `pool.on("error", ...)` in `lib/db/src/index.ts`; the pool recovers by opening new connections.

**Why:** unhandled `'error'` events on an EventEmitter throw and take down the process; this caused intermittent production crashes/restarts independent of the health-check issue.
