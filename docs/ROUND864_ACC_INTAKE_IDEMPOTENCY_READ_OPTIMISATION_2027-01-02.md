# Round864 — ACC intake idempotency read optimisation

**Date:** 2 January 2027  
**Base:** `59d39b5a2591053484fc3515a3635870b2c21f2c`  
**Scope:** Bounded Mongoose read optimisation for the tenant-scoped ACC intake replay path.

## Finding

The ACC intake recording service already applied the tenant predicate, MongoDB session and a 10-second query deadline to its idempotency/contribution lookup. The replay decision reads only `tenantId`, `idempotencyKey`, `contributionId` and `payloadHash`, but the query previously hydrated a full Mongoose document without an explicit projection.

## Change proposed

- Require the query adapter to support `.select()`, `.maxTimeMS()`, `.session()` and `.lean()`.
- Project only the four fields used by replay/conflict validation.
- Retain the tenant-scoped `$or` predicate, 10-second deadline and active transaction session.
- Use `.lean()` to avoid full Mongoose document hydration on this read-only path.
- Extend the service test to assert the exact projection, deadline, lean lookup and fail-closed behaviour when the adapter lacks required capabilities.
- Add the service test to the tenant-query safety workflow on both pull requests and main pushes.

## Evidence boundary

This reduces result payload and document hydration on one idempotency lookup. It is not a measured latency improvement and does not establish end-to-end backend responsiveness, live MongoDB replica-set concurrency or production load performance. Exact-head tenant-query, frontend, recovery and documentation CI must pass.

## Remaining programme

The full FMP lifecycle remains incomplete: evidence-provider verification, authenticated API/UI integration, AROC agreement entitlements, AROCC production calculations/payable controls and ADW provider settlement are separate gates. No receipts, entitlements, ledger postings or payouts are enabled by this change. Production remains NO-GO.
