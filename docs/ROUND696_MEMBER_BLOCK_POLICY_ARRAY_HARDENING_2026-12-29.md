# Round696 — Member block policy array hardening (29 December 2026)

## Summary

PR #955 hardened the pure bilateral member-block gate against hostile array proxies and malformed array shapes.

- PR: https://github.com/AMMBureau/ammbureau/pull/955
- Merge commit: `3be2e751c9b7535ce9d5d6ff4428944f5f3ab068`
- Implementation: `server/memberBlockPolicy.mjs`
- Tests: `server/memberBlockPolicy.test.mjs`

## Defect and correction

The prior implementation iterated to `records.length` using ordinary property access. An array Proxy can intercept that access through its `get` trap, executing caller-controlled behavior during a security decision.

The policy now:
1. Reads `length` through `Object.getOwnPropertyDescriptor` and requires an own data descriptor with a safe non-negative integer.
2. Uses the snapshotted length, never `records.length`, during iteration.
3. Requires the exact own-key set to consist of `length` and every canonical in-range numeric index.
4. Fails closed on extra keys, sparse arrays, hostile reflection traps, and malformed records.

Regression tests prove that the array Proxy `get` trap is not invoked and that extra keys and hostile length-descriptor reflection deny clearance.

## Verification

Exact PR-head checks passed:
- Member block policy security tests.
- Tenant query safety.
- Frontend build and tests.
- Tenant isolation and privacy contract tests.
- Recovery documentation invariants.
- Round118/Round123 recovery artifact integrity.

Post-merge checks passed:
- Member block policy security tests (run 52576533246).
- Tenant query safety (run 52576533362).
- Frontend build and tests (run 52576533413).
- Recovery governance checks (run 52576533333).

## Scope and remaining requirements

This is a pure policy hardening change. The policy documentation still requires callers to:
- Derive actor and tenant identity from authenticated server context.
- Query persisted block records within the trusted tenant scope.
- Normalize persisted identifiers before invoking the policy.
- Apply the result consistently to discovery, introductions and communication authorization.

No authenticated route, database query, block/unblock service, messaging runtime or end-to-end member journey is added by this PR. Do not describe member blocking as operational until those service and runtime integrations are implemented and verified.

Production remains NO-GO pending the full application runtime, security and release acceptance gates.
