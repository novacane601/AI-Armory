---
name: ObjectStorageService.readImageBytes SSRF guard
description: Why server-side fetch of stored image URLs must validate against internal targets
---

`ObjectStorageService.readImageBytes(url)` serves object-storage paths (`/objects/...`, `/api/storage/objects/...`) directly, but falls back to `fetch(url)` for absolute external URLs. Image URLs are user-supplied (paste-URL option in the Add Image dialog) and can be marked `official`, then consumed by the AI generate route.

**Rule:** Any server-side fetch of a user-supplied URL must pass an SSRF guard (`assertSafePublicUrl`): require http(s), resolve DNS and reject private/loopback/link-local/metadata IPs (v4 + v6 incl. IPv4-mapped), use `redirect: "error"`, and enforce `image/*` content-type + a byte cap.

**Why:** Without the guard an attacker could set an official image URL to `http://127.0.0.1:1106/...` (Replit sidecar) or a cloud metadata endpoint and exfiltrate internal data via generation. Flagged by code review as high severity.

**How to apply:** Reuse/extend the guard for any new feature that fetches user-provided URLs server-side; never `fetch()` a raw user URL directly.
