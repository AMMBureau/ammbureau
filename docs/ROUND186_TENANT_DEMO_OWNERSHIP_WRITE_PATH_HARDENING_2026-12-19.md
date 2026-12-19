## Round186 — tenant demo-ownership write-path hardening

**Date:** 2026-12-19  
**Base:** Round184 isolated Round20-derived candidate  
**Status:** isolated recovery candidate; not integrated into canonical application source.

### Finding

Round184 protected tenant/demo ownership metadata in query updates and `$setOnInsert`, but two other Mongoose write paths remained weaker:

1. `save` stamped demo metadata only when a new document was created inside a demo scope. A caller could supply demo metadata on a new ordinary-tenant document, or modify demo ownership fields on an existing document before saving.
2. `insertMany` stamped metadata in demo scope but did not remove caller-supplied demo metadata in ordinary tenant scope.

### Remediation

- New document saves derive demo ownership from the authenticated tenant scope. Demo scope stamps the server-provided batch ID and `isDemoData=true`; ordinary tenant scope clears the batch ID and forces `isDemoData=false`.
- Existing document saves reject modifications to `demoBatchId` or `isDemoData`.
- `insertMany` follows the same scope-derived behavior: stamp in demo scope; remove caller-supplied batch metadata and force `isDemoData=false` otherwise.
- Tenant ID remains validated and server-stamped by existing middleware.

### Regression coverage

- Added tenant-boundary contract coverage for save-time stamping, modification rejection and insertMany scope behavior.
- Updated the demo-data lifecycle contract to assert the stronger save middleware contract.
- Focused tenant and demo suites: **20 passed**.
- Full `npm run test:offline`: **266 passed, 0 failed, 0 skipped**, exit code 0.

### Build boundary

`npm run build` exits 2 with `TS2688: Cannot find type definition file for 'vite/client'`. This candidate has no dependency installation or verified lockfile. No shim or fabricated lockfile was introduced.

### Integration and release boundary

This patch applies only to the isolated Round20-derived candidate. It has not been applied to canonical application source or a GitHub integration branch. Live MongoDB, authenticated browser E2E, production deployment, MAC vault/provider operations and backup/restore acceptance are not verified. Production remains **NO-GO**.


## Round187 archive correction

The first Round186 archive export later supplied to the session was truncated (48,392 bytes) and failed ZIP integrity. It is rejected and must not be used. The complete candidate was rebuilt from the preserved workspace and verified as a 250-file ZIP (1,367,617 bytes), SHA-256 `f8b76324127c5335fde9975d7928fe36f0f3b868ad635d21391616f7f30ed137`. See `docs/ROUND187_ROUND186_ARCHIVE_INTEGRITY_CORRECTION_2026-12-19.md` and the replacement checksum sidecar under `recovery/artifacts/`. The rebuilt workspace rerun passed 266/266 offline tests; the build remains blocked by missing `vite/client` definitions.
