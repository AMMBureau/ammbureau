# Round860 — ACC reconciliation query projection and backend responsiveness

**Date:** 2 January 2027  
**PR:** [#1185](https://github.com/AMMBureau/ammbureau/pull/1185)  
**Validated PR head:** `a3d83a79b57efd2abbce50d0152cc61d141f3dca`  
**Merge commit:** `56567ea58a7737efa1bac0b0826fd6ee20dacf5b`

## 1. Change

The ACC reconciliation service now applies explicit field projections to both the tenant-scoped idempotency-decision lookup and immutable contribution-intake lookup, then uses Mongoose `lean()` for those read-only results. The service retrieves only the fields required for the decision, retains the tenant predicate, MongoDB session and 10-second `maxTimeMS` bound, and requires the query adapter to support projection and lean reads.

The service test harness now requires both projection and lean execution. This reduces unnecessary document hydration and database payload for this code path; no production latency measurement is claimed.

## 2. Validation

PR #1185 passed its exact-head checks:
- Tenant query safety, including the ACC reconciliation service contract.
- Frontend build and contract suite.
- Tenant isolation and privacy contract suite.
- Recovery documentation invariants.
- Round118/Round123 recovery artifact integrity.

The most recent exact-head tenant-query run passed 303 tests with zero failures; frontend contract validation passed 1,274 tests with zero failures. These are CI/offline contract results, not live performance or MongoDB replica-set evidence.

## 3. Remaining backend responsiveness work

This change is deliberately scoped to the ACC reconciliation reads. Ecosystem-wide backend responsiveness still requires instrumentation and bounded work across connection-pool acquisition, DNS/TLS/network, authorization and provider calls, transaction callback operations, worker queues/backpressure/retries, serialization and streaming. Database `maxTimeMS` does not bound all of those phases, and a JavaScript timeout must not be presented as cancellation of an in-flight database transaction.

Next acceptance: disposable replica-set tests for concurrent idempotent submissions, query plans/index use, failure injection, evidence-verifier latency, p50/p95/p99 measurements and load/backpressure behavior.

## 4. Financial and release safety

The decision remains append-only and separate from the intake claim. No receipt, live funds acceptance, entitlement, ledger posting, payable instruction or payout is enabled. Production remains **NO-GO** until all ACC/CP/AROC/AROCC/ADW, provider, security, privacy, jurisdiction and runtime gates pass.
