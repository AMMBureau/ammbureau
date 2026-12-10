# Round144 — concurrency-safe uniqueness for active workflows

**Date:** 10 December 2026  
**Scope:** Isolated Round20-derived recovery candidate. Not integrated into canonical `main`.

## Findings addressed

Round20 had dropped Iteration16 database uniqueness protections for three active workflows. Route-level read-before-create checks alone are not safe under concurrent requests: two requests can both observe no active record and then both insert.

## Changes

- `DataRightsRequest`: added a derived `active` flag and a partial unique index scoped by tenant, account and request type for active account-deletion requests. Creation, cancellation and administrative status transitions maintain the flag. Duplicate-key races return HTTP 409.
- `VerificationCase`: added a partial unique index scoped by tenant, account and verification type for `pending` / `in_review` cases. Duplicate-key races return HTTP 409. Closed cases remain historical and can be resubmitted.
- `WaliRelationship`: added a partial unique index scoped by tenant and member for `invited` / `connected` relationships. Duplicate-key races return HTTP 409. Revoked relationships remain historical.
- Startup preflight groups existing records and fails closed when duplicates exist. It does not delete, merge, or silently choose a winner. For deletion requests only, after the duplicate check, it backfills the derived `active=true` flag on open legacy requests.
- The database unique indexes remain the final race-safe authority even when concurrent requests pass route-level checks simultaneously.

## Verification

- Focused concurrency uniqueness contract tests: **4 passed, 0 failed**.
- Full offline suite: **266 passed, 0 failed, 0 skipped**.
- JavaScript syntax checks completed without errors.
- Runtime/database integration is not established: MongoDB is unavailable in this environment, so actual index creation, partial-index compatibility, migration behavior on a disposable database, and concurrent HTTP requests remain unverified.

## Deployment/migration caution

Do not deploy this candidate directly against production data. Run the startup duplicate preflight against a backed-up disposable copy first. If any duplicate groups are found, resolve them through an explicitly reviewed, audited, tenant-scoped data migration before allowing index creation. Existing database indexes are not automatically dropped.

**Release decision: NO-GO for production.**
