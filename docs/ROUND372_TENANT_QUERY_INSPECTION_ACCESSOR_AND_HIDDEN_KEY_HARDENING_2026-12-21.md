# Round372 — tenant query inspection accessor and hidden-key hardening

**Date:** 21 December 2026  
**Implementation PR:** [#372](https://github.com/AMMBureau/ammbureau/pull/372)  
**Merge commit:** `a63f85f80b1327538d01d23592476885ca932632`  
**Release decision:** **PRODUCTION NO-GO**

## Change delivered

The tenant query safety helper previously used `Object.entries` to inspect aggregation and update objects. `Object.entries` evaluates enumerable getters. A hostile accessor could therefore execute code during a security-policy check.

PR #372 replaces that inspection with descriptor-based own-property inspection:
- Accessor-backed properties are rejected without invoking getters.
- Symbol keys are rejected.
- Non-enumerable prohibited aggregation operators are detected.
- Sparse arrays, array subclasses and non-plain aggregation stage records fail closed.
- Update payloads reject accessors and symbol keys.
- Existing cycle detection and valid shared acyclic references remain covered.
- BSON ObjectId/Date-like scalar values are not recursively treated as pipeline stages.

Files changed:
- `server/tenantQuerySafety.mjs`
- `scripts/tenant-query-safety-tests.mjs`

## Verification

Exact PR-head:
- Tenant query safety: [run 50789920265](https://github.com/AMMBureau/ammbureau/actions/runs/50789920265) — **61 passed, 0 failed**.
- Recovery governance: [run 50789920185](https://github.com/AMMBureau/ammbureau/actions/runs/50789920185) — all three jobs passed.

Post-merge:
- Tenant query safety: [run 50790038586](https://github.com/AMMBureau/ammbureau/actions/runs/50790038586) — passed.
- Recovery governance: [run 50790038628](https://github.com/AMMBureau/ammbureau/actions/runs/50790038628) — passed.

## Scope boundary

This is a policy-input hardening improvement. It does not authenticate tenant identity, prove Mongoose middleware registration in a live runtime, or replace disposable-database cross-tenant integration tests. Production middleware must continue to derive tenant identity from verified server-side credentials and enforce tenant membership.

All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**. Production remains **NO-GO**.
