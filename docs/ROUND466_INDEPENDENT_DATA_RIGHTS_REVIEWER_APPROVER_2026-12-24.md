# Round466 — independent data-rights reviewer and approver enforcement

**Date:** 24 December 2026  
**Base:** `e89b6f2da59d77d20a59b149495e5735484fba89` (Round465 transfer registry merged)  
**Source lineage:** Reconciles the implementation previously held in stale PR #455 onto current main, retaining the current plain-data-record hardening.

## Changes
- Persist separate `reviewedBy/reviewedAt` and `approvedBy/approvedAt` fields in the backend data-rights request model.
- Add model validation preventing the data subject from reviewing or approving their own request.
- Require an independent recorded reviewer before approval, require approver identity/timestamp for approved records, and reject reviewer/approver identity reuse.
- Mirror independent approval in the frontend lifecycle contract and record approval actor/time.
- Add model source-contract tests to the existing tenant model-registration CI suite.
- Update lifecycle tests to exercise separate reviewer and approver actors while preserving current strict input-record validation.

## Security boundary
This is defense in depth, not a complete data-rights service. It does not authenticate staff, derive identities from sessions, enforce persisted role membership, authorize API routes/workers, create transactional audit/outbox records, execute exports/erasures, enforce legal holds or prove MongoDB validation behavior. The caller must enforce trusted server identity and tenant scope.

## Acceptance
Exact-head frontend build/tests, tenant-query-safety, tenant/privacy contracts and recovery governance must pass. Mongoose runtime tests and authenticated route/worker acceptance remain required. Production remains NO-GO.
