# AMMB Round 40 — Legacy Count Query Tenant Scoping

**Date:** 2 December 2026  
**Base:** Round39 complete isolated source candidate.  
**Scope:** Tenant query middleware and tenant-owned model uniqueness contracts. No database or canonical application source was modified.

## Finding 1 — deprecated Mongoose `count()` query was not in tenant middleware list

The tenant isolation plugin scoped `countDocuments()` and denied `estimatedDocumentCount()`, but omitted the deprecated Mongoose `count()` query operation. Mongoose exposes query middleware for `count`; a caller using this legacy API could therefore execute a tenant-owned count without the plugin adding its tenant and demo-visibility predicates.

### Correction

Added `count` to the same fail-closed query middleware operation list as `countDocuments`. The existing guard now requires AsyncLocalStorage tenant context, rejects an explicit conflicting tenant filter, applies the tenant predicate and applies demo-data visibility.

## Finding 2 — tenant-owned uniqueness coverage was too narrow

The previous regression test checked only `AuthToken.tokenHash`. It did not systematically protect all tenant-owned models against a future field-level global `unique: true` declaration or a compound unique index that omitted `tenantId`.

### Correction

Added a model-inventory regression test that rejects field-level global unique declarations in tenant-owned model schemas and requires `tenantId` in each explicit unique index key. The global `Tenant` registry is excluded.

## Verification

- Full offline suite: **279 passed, 0 failed, 0 skipped**.
- Full suite after applying the Round40 delta to a clean extraction of the Round39 full source candidate: **279 passed, 0 failed, 0 skipped**.
- Focused tenant-boundary and query-safety tests: **17 passed, 0 failed**.
- Runtime preflight: **0/15 passed; 15 blocked** (dependencies and lockfile unavailable; Docker/Podman/MongoDB/ClamAV unavailable; npm registry DNS `ECONNREFUSED`).
- Build remains blocked by `TS2688: Cannot find type definition file for 'vite/client'`.
- Modified JavaScript contract test syntax check passed.

## Limitations

Offline contracts do not prove live Mongoose middleware execution. A disposable MongoDB integration test remains required. The Round39 AuthToken index migration remains unapplied; the existing global `tokenHash_1` index must be inspected and migrated under the Round39 runbook with backup, duplicate checks and rollback. No live DB migration was performed. Cross-tenant/chapter API negative tests, browser E2E, reproducible dependency installation, archive provenance reconciliation and production operations acceptance remain open. Application source remains isolated from canonical `main`.

**Release decision: NO-GO.** Round40 closes the legacy count middleware gap and broadens uniqueness regression coverage; it does not certify runtime or production isolation.