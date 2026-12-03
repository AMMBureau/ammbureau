# AMMB Round 39 — Mongoose Bypass and Tenant Index Audit

**Date:** 2 December 2026  
**Scope:** Reconstructed isolated candidate through Round38, then applied Round39 changes. No application source was merged into canonical `main` and no database was modified.

## Findings and changes

### 1. Middleware bypass APIs were not comprehensively fenced

The tenant plugin protects ordinary query operations and explicitly denies `bulkWrite`, while raw collection access was already confined to the startup legacy migration. However, the regression suite did not guard against introducing model change streams (`watch`), `bulkSave`, `bulkWrite`, or additional direct collection calls elsewhere.

Added a source-boundary regression test that rejects `.watch()`, `.bulkSave()`, `.bulkWrite()`, and `.collection()` calls throughout server source. The sole permitted `.collection()` access remains inside `migrateLegacyRecords()`. A separately reviewed tenant-safe adapter is required before any such API can be introduced.

### 2. AuthToken had global rather than tenant-scoped uniqueness

`AuthToken.tokenHash` used a field-level global unique index, unlike the tenant-scoped unique constraints used by other tenant-owned records. Changed the schema to a compound unique index on `{ tenantId: 1, tokenHash: 1 }` and added a contract test to prevent regression.

**Important deployment constraint:** Mongoose `createIndexes()` does not automatically remove the old global `tokenHash_1` index. No database was available or modified in this round. The old index remains effective until an operator performs the controlled migration described in `TENANT_INDEX_MIGRATION_RUNBOOK.md`. Do not report this index transition as deployed until verified in the target database.

## Verification

- Full offline suite: **278 passed, 0 failed, 0 skipped**.
- Clean extracted candidate retest: **278 passed, 0 failed, 0 skipped**.
- Focused tenant-boundary and query-safety tests: **16 passed, 0 failed** (10 boundary + 6 aggregation/update safety).
- Runtime preflight: **0/15 passed; 15 blocked** (dependencies and lockfile missing; Docker/Podman/MongoDB/ClamAV unavailable; npm registry DNS `ECONNREFUSED`).
- Build remains blocked by `TS2688: Cannot find type definition file for 'vite/client'`.

## Limitations

- Static source contracts do not prove Mongoose middleware behavior against a live MongoDB server.
- No live database index inspection or migration was performed.
- Cross-tenant and cross-chapter API negative tests, browser E2E, full runtime installation/build, source archive provenance reconciliation, and production operations acceptance remain open.
- Recovered application source remains isolated from canonical `main`.

**Release decision: NO-GO.** Candidate-only source and test improvements; no production approval.