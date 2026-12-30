# Round804 — FMP synthetic ROI snapshot commit-boundary regression

**Date:** 30 December 2026  
**Status:** Focused service-contract test hardening; synthetic shadow-only accounting.

## Change

The synthetic ROI snapshot recording service already performs snapshot persistence and its audit receipt through the shared tenant mutation transaction. Its existing tests cover successful persistence, idempotent replay, append-only versioning, audit failure rollback and hostile input rejection.

This round adds the missing explicit transaction-commit failure regression. The test allows the service callback to save the snapshot and append audit evidence, then makes the transaction commit fail. It asserts that:

- the service rejects rather than returning a successful persisted-snapshot result;
- the in-memory transaction harness rolls back the snapshot;
- no transaction commit is recorded;
- abort handling and session cleanup occur; and
- no payout instruction is created (the service remains synthetic shadow-only).

The existing FMP policy workflow already includes this service test file in both its push and pull-request path filters and test command, so the new regression is exercised by the established FMP workflow when this test change is proposed.

## Verification boundary

This is an in-memory service-contract regression, not MongoDB replica-set durability, concurrent-writer acceptance, live accounting, ROI entitlement approval, or payout execution. No live funds, wallet transfers, partner returns or payout instructions are enabled.

Production remains **NO-GO** pending integrated authenticated runtime, database transaction/unique-index acceptance, finance governance and jurisdictional authorization.
