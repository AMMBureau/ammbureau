# Round323 — agent lease hardening and post-merge verification

**Date:** 20 December 2026  
**Canonical merge:** PR #283 at `5191742f33dac44b569b0675e3c991521629c048`  
**Release posture:** **NO-GO** — pure state-machine contracts are not a durable agent worker runtime.

## 1. Finding

PR #281 added an expiry guard for both worker completion and failure transitions. A follow-up review identified a malformed-date edge case: JavaScript `Date.parse(undefined)` and invalid date strings produce `NaN`, and `NaN <= now` evaluates false. A malformed lease expiry could therefore evade an expiry-only comparison if worker and lease identifiers matched.

## 2. Change delivered

PR #283 updates `frontend/src/agentExecutionLifecycle.mjs` so both `complete` and `fail` require:
- Matching worker identity.
- Matching lease identifier.
- A finite, parseable lease expiry.
- An expiry strictly later than the transition timestamp.

Regression tests verify malformed expiry strings are rejected for both completion and failure. The earlier expired-lease regression from PR #281 remains in the suite.

## 3. Verification

PR #283 head: `5be5429d9c6f43894c8b7d783ede84255bb843c0`.
- Frontend build/tests run #50680418254: passed.
- Frontend navigation tests run #50680418258: passed.
- Recovery governance run #50680418276: passed.

Merged as `5191742f33dac44b569b0675e3c991521629c048`.
Post-merge:
- Frontend build/tests run #50680501467: passed.
- Recovery governance run #50680501306: passed.

PR #281 also merged at `1cc2549be5aeb50c0f847a8fc38d9c41fe2bd447`; post-merge frontend build/test #50680341997 and recovery governance #50680342095 passed.

## 4. Operational boundary

This is fail-closed validation in a pure state-machine contract. It does not provide durable distributed leases, atomic lease renewal, worker fencing tokens, cross-process locking, crash recovery, queue delivery, persistent task state, execution sandboxing or a production autonomous agent. Those remain runtime work.

## 5. Next agent-runtime controls

1. Persist leases with atomic compare-and-swap/transaction semantics.
2. Use monotonic fencing tokens so an expired worker cannot commit after a replacement worker starts.
3. Make renewal conditional on current lease owner, fencing token and unexpired lease.
4. Ensure every tool side effect checks run state, mandate, budget, approval and kill-switch at execution time.
5. Persist idempotency keys and side-effect receipts transactionally.
6. Add worker crash/restart, lease-steal, renewal race, duplicate delivery and stale completion integration tests.
7. Emit immutable audit events for request, policy, approval, lease acquisition/renewal, tool execution, result and recovery.

Production remains **NO-GO** until these controls are integrated into authenticated runtime and verified in staging.
