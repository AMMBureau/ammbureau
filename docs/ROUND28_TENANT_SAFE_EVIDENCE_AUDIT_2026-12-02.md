# AMMB Round 28 — tenant-safe evidence reconciliation contract

**Date:** 2 December 2026  
**Base:** Round27 recovery candidate patch  
**Status:** Isolated recovery candidate; no application source merged into canonical `main`.

## Audit finding and correction

A follow-up review found that the Round27 helper accepted a Mongoose model and called `find({})`. AMMB's tenant-isolation plugin requires tenant context and injects the current tenant filter into ordinary model queries. Therefore, a normal model query is not a system-wide metadata inventory; depending on the caller's async tenant context it would either fail or silently inventory only one tenant. Since encrypted evidence files share one directory across tenants, that incomplete inventory could incorrectly label another tenant's evidence as orphaned.

## Changes

1. Replaced the model-query dependency with an explicit `listMetadata()` callback. The callback must enumerate all tenants using trusted tenant-scoped reads; a plain Mongoose model is rejected by the helper contract.
2. Added inventory-shape validation and reports duplicate metadata references as a separate count.
3. Added a regression test proving that the unsafe model-query interface is rejected.
4. Updated the Round27 documentation wording and the implementation status.
5. Kept reconciliation read-only; no file or database deletion is performed.

## Verification

- Full offline suite: **264 passed, 0 failed, 0 skipped**.
- Focused evidence reconciliation tests: **3 passed, 0 failed**.
- JavaScript syntax checks: passed.
- Runtime preflight: **0/15 passed; 15 blocked** (dependencies absent, no lockfile, Docker/Podman/MongoDB/ClamAV absent, npm registry DNS `ECONNREFUSED`).
- Build: blocked at TypeScript with `TS2688: Cannot find type definition file for 'vite/client'`.
- No live MongoDB, all-tenant metadata enumeration, shared-volume audit, API runtime or browser E2E is claimed.

## Remaining controls

A production-ready caller still needs to enumerate every tenant from the global Tenant registry, query `ModerationEvidence` separately inside each tenant context with demo visibility included, and combine the results. This must include inactive tenants and historical/demo records. The helper itself intentionally does not bypass tenant middleware. Any remediation of orphan files requires a separate approved retention, legal-hold and backup-aware process.

**Release decision: NO-GO.** Round28 closes an unsafe API contract in the candidate only; live verification and canonical source integration remain outstanding.
