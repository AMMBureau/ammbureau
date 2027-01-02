# Round861 — MAD cleanup receipt read optimisation

**Date:** 2 January 2027  
**PR:** [#1187](https://github.com/AMMBureau/ammbureau/pull/1187)  
**Merge commit:** `32304a1c6aeb2cfe17247e35f988eb6834f0c81d`

## Change

The append-only demo-cleanup receipt recording service now projects its tenant-scoped idempotency lookup to exactly `tenantId`, `idempotencyKey` and `receiptHash`, then uses a Mongoose lean read. This avoids hydrating the full receipt document for a comparison that needs only those fields. The tenant filter, transaction session and 10-second MongoDB `maxTimeMS` bound remain in place.

The service test harness asserts the exact projection and lean query path. The receipt recording service is now explicitly included in the tenant-query-safety workflow.

## Exact-head validation

PR #1187 head `2af09445d93b05ea75fbd88bcb5e93abed5d95ed` passed:
- Tenant-query safety: 310 tests, zero failures.
- MAD cleanup inventory/receipt policy: 29 tests, zero failures.
- Frontend build and contract workflow: success.
- Tenant-isolation/privacy contracts: success.
- Recovery documentation invariants: success.
- Round118/Round123 recovery artifact integrity: success.

## Scope boundary

This is a query-payload and Node.js document-hydration optimisation for the receipt idempotency read. It does not execute cleanup and does not establish live database latency, production throughput or full backend responsiveness. The MAD cleanup runner, all-tenant evidence inventory, private object-store integrity, crash/retry and disposable multi-tenant MongoDB acceptance remain outstanding under issue #4.

Production remains **NO-GO** pending complete runtime, privacy, security, jurisdiction and operational acceptance.
