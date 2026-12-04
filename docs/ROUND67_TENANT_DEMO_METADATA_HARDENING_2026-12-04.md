# AMMB Round67 — tenant isolation and demo metadata hardening

**Date:** 4 December 2026  
**Base:** Round63 isolated Round20-derived candidate with session-claim hardening.  
**Disposition:** isolated candidate patch only; not integrated into GitHub application source.

## Changes

1. Tenant/demo metadata is server-owned for new document saves and insertMany. Both paths overwrite caller-supplied demo flags from trusted AsyncLocalStorage scope, including clearing demo markers for ordinary writes.
2. Existing document saves reject caller modifications to demoBatchId or isDemoData.
3. Query update validation blocks tenantId, demoBatchId and isDemoData mutations, including dotted protected paths. Direct protected fields in $setOnInsert are accepted only because middleware overwrites them; nested protected paths and malformed operator payloads fail closed.
4. Upserts always stamp tenantId, demoBatchId and isDemoData from trusted tenant scope.
5. Replacement operations are disabled for tenant-owned collections; count and findOneAndRemove operations are included in tenant scoping.
6. Aggregation guard additionally rejects positional/unscoped stages ($search, $searchMeta, $geoNear, $vectorSearch, $changeStream, $collStats, $indexStats, $documents), invalid pipeline shapes and remains cycle-safe.
7. Added regression assertions for forged demo metadata, nested protected update paths, invalid $setOnInsert payloads and aggregation stages.

## Verification

- Focused tenant-boundary/query-safety tests: **10 passed, 0 failed**.
- Full offline suite: **250 passed, 0 failed, 0 skipped**.
- JavaScript/MJS syntax checks: **71/71 passed**.
- Full build: blocked at TS2688 because `vite/client` type definitions are unavailable.
- Server-only TypeScript check: blocked at TS2688 because `node` type definitions are unavailable.
- Runtime preflight: **0/15 passed; 15 blocked** (dependencies, lockfile, Docker/Podman, MongoDB tools, ClamAV and npm registry DNS).
- No live MongoDB/API, Mongoose middleware integration, browser E2E or deployment verification was possible.

## Artifacts and hashes

- Base Round63 ZIP SHA-256: `9a97c675b00f3dcd8a0ef17623e3636a08251858579abb7db00621cff9717072`
- Round67 candidate ZIP SHA-256: `ee47a3d6ebac30b5d79368cffa769ffeebcdb6fffa63d72dca1406cec1e527e2`
- Round67 patch SHA-256: `0691ad9a94efeb4e5c4df8838f05e45497d5a80399dee85a6cf62bb4251d5593`
- Evidence bundle SHA-256: `3ac447f63064a490eac13616e28ffea485cedb8f5c1356596c62afef42b64fbd`

The patch applies only to the exact Round63 candidate base above. Do not apply it to Iteration16 or any other source snapshot without a fresh three-way review.

**Production status remains NO-GO.**
