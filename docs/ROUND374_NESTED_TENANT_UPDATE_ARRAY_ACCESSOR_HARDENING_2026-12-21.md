# Round374 — nested tenant update array accessor hardening

**Date:** 21 December 2026  
**Implementation PR:** [#374](https://github.com/AMMBureau/ammbureau/pull/374)  
**Merge commit:** `33a5254bc69bd655a9782179503c67025629e4be`  
**Release decision:** **PRODUCTION NO-GO**

## Change delivered

A follow-up review of the Round372 descriptor-based tenant query inspection found that nested update arrays still used `Array.prototype.map`. That can execute accessor-backed array elements and silently skip sparse entries.

PR #374 adds descriptor-based array inspection for nested update values:
- Accessor-backed array elements are rejected without executing getters.
- Sparse arrays are rejected.
- Custom-prototype arrays and malformed extra/symbol keys are rejected.
- Existing nested protected-field detection and cycle detection remain intact.

Files changed:
- `server/tenantQuerySafety.mjs`
- `scripts/tenant-query-safety-tests.mjs`

## Verification

Exact PR-head:
- Tenant query safety: [run 50790421425](https://github.com/AMMBureau/ammbureau/actions/runs/50790421425) — passed.
- Recovery governance: [run 50790421736](https://github.com/AMMBureau/ammbureau/actions/runs/50790421736) — all three jobs passed.

Post-merge:
- Tenant query safety: [run 50790510286](https://github.com/AMMBureau/ammbureau/actions/runs/50790510286) — passed.
- Recovery governance: [run 50790510252](https://github.com/AMMBureau/ammbureau/actions/runs/50790510252) — all three jobs passed.

## Scope boundary

This is query-policy input hardening. It does not prove authenticated tenant identity, live Mongoose registration or database-level tenant isolation. Those still require integration tests with a disposable database and verified server-side sessions.

All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**. Production remains **NO-GO**.
