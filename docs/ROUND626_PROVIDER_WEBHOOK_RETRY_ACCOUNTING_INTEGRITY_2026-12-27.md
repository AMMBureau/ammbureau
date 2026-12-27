# Round626 — provider webhook retry accounting integrity — 27 December 2026

## Merged increment

- PR #835 merged as `d01fb5b87295bb21882484e5287302c1972ccb82`.
- The provider webhook inbox lifecycle now rejects persisted attempt counters unless they are non-negative safe integers.
- Retry limits must be positive safe integers.
- This prevents coercible strings, fractions, negative values and unsafe-integer overflow from weakening retry accounting.
- Added regression tests for malformed counters, invalid limits and exhaustion at the configured attempt count.

## Verification

- Exact corrected-head workflow [52162795848](https://github.com/AMMBureau/ammbureau/actions/runs/52162795848) passed: `node --test frontend/src/providerWebhookInboxLifecycle.test.mjs`.
- The initial PR-head run [52162753868](https://github.com/AMMBureau/ammbureau/actions/runs/52162753868) failed at module parse time because two switch cases declared the same lexical binding. The issue was corrected in the branch; the corrected head passed.
- The post-merge workflow result is tracked separately and is not inferred from the PR-head pass.

## Scope boundary

This is a pure frontend-workspace lifecycle contract. It does not provide a durable server inbox, database unique constraints, compare-and-set lease persistence, authenticated webhook routes, transactionally coupled domain mutations and outbox writes, or live provider synchronization. The webhook system remains non-operational until those server/runtime capabilities are recovered, implemented and verified.

## Programme and release status

This incremental safeguard does not complete the WooCommerce integration, Developer Platform, WordPress integration, full frontend, MAC/MAD, audit/data-rights execution or recovered application server. Continue the whole-ecosystem workstreams in parallel, preserve source provenance and do not claim production readiness. Production remains **NO-GO**.
