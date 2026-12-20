# Round324 — autonomous-agent worker lease renewal lifecycle

**Date:** 20 December 2026  
**Canonical merge:** PR #288 at `89807d1f3f5e75613c953f3a92b2ef006c1d6564`  
**Release posture:** **NO-GO** — a pure lease state transition is not a distributed worker runtime.

## 1. Change delivered

PR #288 adds a `renew` transition to `frontend/src/agentExecutionLifecycle.mjs`.

The transition requires:
- The run is currently `running`.
- The actor is an authorized agent worker.
- The worker ID and lease ID match the active lease.
- The existing lease expiry is valid and still in the future.
- The requested new expiry is valid, still in the future and strictly later than the current expiry.
- Lease identity and worker ownership remain unchanged.

Regression tests cover successful extension, wrong worker, non-increasing expiry, malformed new expiry, expired current lease and malformed current lease.

## 2. Verification

PR #288 head: `359c5f31aadba01e7044323fa3e53eda43d9d31e`.
- Frontend build/tests #50680770903: passed.
- Frontend navigation #50680770856: passed.
- Recovery governance #50680770830: passed.

Merged as `89807d1f3f5e75613c953f3a92b2ef006c1d6564`.
Post-merge:
- Frontend build/tests #50680825752: passed.
- Recovery governance #50680825681: passed.

The preceding lease fixes are recorded in [Round323](./ROUND323_AGENT_LEASE_HARDENING_AND_POSTMERGE_VERIFICATION_2026-12-20.md): PR #281 rejects expired failure transitions and PR #283 rejects malformed/non-finite lease expiries for both completion and failure.

## 3. Security boundary

This helper validates a state transition only. It cannot provide atomic lease renewal across workers or processes. The authenticated worker service must enforce:
- Transactional compare-and-swap or equivalent atomic persistence.
- Monotonic fencing tokens and stale-worker rejection at every side-effect boundary.
- A configured maximum lease duration and heartbeat cadence.
- Durable queue semantics, idempotency and recovery after worker crashes.
- Budget and policy checks at execution time, not only at queue time.
- Immutable audit of acquisition, renewal, expiry, tool execution and recovery.

Production remains **NO-GO** until these controls are integrated and verified in authenticated staging.
