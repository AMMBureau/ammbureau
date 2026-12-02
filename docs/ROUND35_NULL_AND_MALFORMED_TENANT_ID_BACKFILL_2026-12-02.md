# AMMB Round 35 — Null and Malformed Tenant ID Backfill Safety

**Date:** 2 December 2026  
**Scope:** Isolated recovery candidate derived from Round34. No application source was merged into canonical `main`.

## Finding

The legacy tenant backfill counted and updated only records where `tenantId` was absent. Records with an explicit `null` or empty-string `tenantId` could evade the migration inventory even though tenant-scoped model access requires a valid tenant identifier. Other malformed, non-ObjectId values could also remain silently outside the backfill count.

## Remediation

- Introduced a shared `unassignedFilter` that matches missing, `null`, and empty-string `tenantId` values.
- Used the same filter for both inventory counts and the controlled `updateMany` operation, avoiding count/update predicate drift.
- Added a separate malformed-identifier inventory for existing, non-empty values that are not BSON ObjectIds.
- Fail startup closed when malformed identifiers are found. They are not automatically reassigned because ownership cannot safely be inferred from their invalid value.
- Added regression coverage for both filter definitions, count usage, fail-closed malformed handling, and the exact update predicate.

## Verification

- Full offline suite: **273 passed, 0 failed, 0 skipped**.
- Full suite after applying the patch to a clean Round34 extraction: **273 passed, 0 failed, 0 skipped**.
- Tenant-boundary contract tests: **6 passed, 0 failed**.
- TypeScript syntax transpilation: passed.
- Runtime preflight: **0/15 passed; 15 blocked** (dependencies/lockfile unavailable, npm registry DNS `ECONNREFUSED`, and Docker/Podman/MongoDB/ClamAV unavailable).
- Build: blocked by `TS2688: Cannot find type definition file for 'vite/client'`.

## Operational caution

The controlled migration still requires a verified backup, per-record ownership validation and explicit `ALLOW_LEGACY_TENANT_BACKFILL=true`. Malformed non-ObjectId tenant values require manual reconciliation before startup can become ready. This patch does not execute migration against any database.

## Remaining limitations

- Actual legacy record counts and ownership distributions remain unknown until a disposable/live database inventory can run.
- Cross-tenant and chapter-scope negative tests still require a runnable API and MongoDB.
- Source archive provenance conflicts remain unresolved; recovered application source remains isolated from canonical `main`.

**Release decision: NO-GO.** Candidate-only remediation; no production approval.
