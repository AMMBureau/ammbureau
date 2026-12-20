# Round323 — autonomous-agent malformed lease expiry hardening

**Date:** 20 December 2026  
**Canonical merge:** PR #283 at `5191742f33dac44b569b0675e3c991521629c048`  
**Release posture:** **NO-GO** — pure state-machine hardening does not establish a production agent runtime.

## Finding

After PR #281, the agent lifecycle rejected expired leases for both completion and failure. A malformed expiry value could still pass: JavaScript date parsing returns `NaN` for missing or invalid values, and a comparison such as `NaN <= now` is false. A corrupted lease could therefore bypass a simple expiry comparison.

## Change merged

PR #283:
- Requires a finite parsed lease expiry before accepting either `complete` or `fail`.
- Rejects missing, invalid and expired lease expiry values.
- Adds regression coverage for malformed expiry on both completion and failure.
- Preserves tenant scope, worker identity, lease ID and audit requirements.

Source:
- `frontend/src/agentExecutionLifecycle.mjs`
- `frontend/src/agentExecutionLifecycle.test.mjs`

## Verification evidence

PR-head workflows all passed:
- Frontend build/test #50680418254.
- Recovery governance #50680418276.
- Frontend navigation #50680418258.

Post-merge workflows on commit `5191742f33dac44b569b0675e3c991521629c048` both passed:
- Recovery governance #50680501306.
- Frontend build/test #50680501467.

PR #281 previously added expired-lease rejection for failure transitions and merged at `1cc2549be5aeb50c0f847a8fc38d9c41fe2bd447`. Its PR-head navigation/build/recovery checks passed; post-merge frontend build/test #50680341997 and recovery governance #50680342095 passed.

## Remaining agent runtime work

These fixes close two helper-level lease-validation gaps; they do not implement:
- Durable queue/lease storage or atomic compare-and-swap.
- Lease renewal, distributed locks or crash recovery.
- Authenticated user/staff identity and signed independent approvals.
- Sandboxed, tenant-scoped tool execution.
- Atomic budget reservation, idempotency and provider receipts.
- Durable audit/outbox, monitoring, replay protection and emergency stop.

The agent must not autonomously decide identity verification, member eligibility, safety enforcement, legal outcomes or marriage suitability.

## Release posture

Production remains **NO-GO**. A complete authenticated agent lifecycle must be demonstrated in staging with failure injection, lease expiry/reclaim, tenant isolation, budget exhaustion, approval expiry, tool sandboxing, audit reconciliation and human kill-switch tests. Main branch protection remains disabled and requires repository administrator action.
