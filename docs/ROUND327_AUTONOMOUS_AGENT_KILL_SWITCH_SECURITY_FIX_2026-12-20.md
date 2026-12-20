# Round327 — autonomous-agent emergency kill-switch security correction

**Date:** 20 December 2026  
**Canonical merge:** PR #296 at `22aaba573f32da99c91ed31f776c54ec663966e3`  
**Release posture:** **NO-GO** — this corrects a domain lifecycle guard; it does not create a live worker runtime.

## 1. Finding

In `frontend/src/agentExecutionLifecycle.mjs`, the worker-start guard previously required `context.killSwitchEnabled === true`. The variable's meaning is that the emergency kill switch is enabled/active, so the prior condition inverted the safety control: active emergency stop could permit start, while inactive state was rejected.

## 2. Correction

PR #296 changes the start guard to require `context.killSwitchEnabled === false`. An active, missing or unknown state now fails closed with `AGENT_KILL_SWITCH_ACTIVE`.

The same PR hardens persisted approval expiry validation. A malformed timestamp produces `NaN`, and a comparison of `NaN <= now` is false; the prior guard could therefore fail to reject malformed stored expiry. Execution now explicitly requires a finite parsed approval expiry and rejects expired or malformed approvals.

## 3. Regression coverage

Tests now cover:
- Explicitly inactive kill switch permits a valid start.
- Active kill switch blocks start.
- Missing kill-switch state blocks start.
- Malformed persisted approval expiry blocks start.
- Existing tenant, budget, approval, lease, audit and worker ownership invariants remain exercised.

## 4. CI and merge evidence

Final PR #296 head: `7950ea8406bf26d9e9078c461caff7f2bce59e07`.

All PR-head workflows passed:
- Frontend navigation tests #50682004778.
- Frontend build and tests #50682004772.
- Recovery governance #50682004738.

Merged into main as `22aaba573f32da99c91ed31f776c54ec663966e3`.

Post-merge workflow discovery returned no run at the immediate first check after merge. Post-merge CI must be checked separately before claiming post-merge verification.

## 5. Runtime requirements remain

This fix is a pure state-machine contract. The production worker must:
1. Read kill-switch state from trusted server-side control-plane state, not browser or model arguments.
2. Enforce it atomically at run acquisition and immediately before every external side effect.
3. Bind kill-switch state to tenant/environment/agent scope and record changes in durable audit.
4. Cancel or safely interrupt active tasks according to an explicit side-effect-aware policy.
5. Reject stale workers using atomic compare-and-swap and monotonic fencing tokens.
6. Ensure emergency stop cannot be bypassed by retry, replay, queue redelivery, lease renewal or a different worker.
7. Test emergency stop during queued, running, retrying and approval-waiting states in authenticated staging.

The pure helper does not implement distributed locking, fencing, durable queue state, tool sandboxing, network egress controls, atomic budget reservation, real approvals, telemetry or a live kill switch endpoint.

Production remains **NO-GO**. No secrets or member personal data are committed.
