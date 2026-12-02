# AMMB Round 37 — Raw MongoDB Collection Access Boundary Audit

**Date:** 2 December 2026  
**Scope:** Isolated recovery candidate derived from Round36. No application source was merged into canonical `main`.

## Finding

Mongoose tenant-isolation middleware can be bypassed by direct native MongoDB collection access (`db.collection(...)`) or direct model collection access (`Model.collection`). The repository currently uses native collection access in the explicit legacy-tenant migration, where raw access is required to inspect and backfill records before tenant middleware can safely operate.

A future raw collection call elsewhere in server code could silently bypass tenant filters, demo-data visibility, and query safety middleware. Existing tests did not assert that this bypass surface remained confined to the migration.

## Remediation

- Added a source-boundary regression test that scans server TypeScript/JavaScript modules for `db.collection(...)` and direct model `.collection(...)` access.
- The only permitted raw collection access is inside `migrateLegacyRecords()` in `server/index.ts`.
- The test computes the exact migration function source range and rejects collection access outside that range; it does not broadly whitelist the entire server entrypoint.
- This round changes test coverage only. It does not change application runtime behavior or database data.

## Verification

- Full offline suite: **275 passed, 0 failed, 0 skipped**.
- Full suite after applying the delta to a clean Round36 extraction: **275 passed, 0 failed, 0 skipped**.
- Tenant-boundary focused suite: **8 passed, 0 failed**.
- Runtime preflight: **0/15 passed; 15 blocked** (dependencies/lockfile unavailable, npm registry DNS `ECONNREFUSED`, Docker/Podman/MongoDB/ClamAV unavailable).
- Build: blocked by `TS2688: Cannot find type definition file for 'vite/client'`.

## Remaining limitations

- Static source scanning is not a substitute for live MongoDB multi-tenant negative tests.
- The migration's direct native access remains intentionally privileged and must remain fail-closed, reviewed, backed up and operator-approved.
- Cross-tenant/chapter runtime tests, full dependency installation and browser E2E remain blocked.
- Recovery archive provenance conflicts remain unresolved; recovered application source stays isolated from canonical `main`.

**Release decision: NO-GO.** Candidate-only test-hardening change; no production approval.
