# Round864 — ACC intake idempotency read optimisation

**Date:** 2 January 2027  
**Base:** `da4c4e0fca45df55d4bcd0d1987177097537acb6`  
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


## Post-merge acceptance update — PR #1192 (2 January 2027)

- Merged to canonical main at `962faf7b32fb388c871d32144bc76fa14917484f`.
- Exact PR head `1a258a0097bd9946825a980c44232b1ade6a6991` passed tenant-query safety (`53250294239`), FMP policy (`53250294241`), frontend build/contracts (`53250294237`), recovery governance (`53250294263`) and documentation integrity (`53250294206`).
- Canonical-main post-merge workflows also passed: tenant query `53250351887`, FMP `53250351921`, frontend `53250351904`, recovery `53250351866`, documentation `53250351911`.
- The post-merge corpus scan covered 753 text files, validated 727/727 catalogue entries, checked 1,037 local links with zero unresolved links and zero secret-pattern findings; public validation covered 24 pages and four official destinations.
- Query payload/hydration reduction is not measured end-to-end latency. Live replica-set/load tests and full ACC provider/API/UI lifecycle remain open.
