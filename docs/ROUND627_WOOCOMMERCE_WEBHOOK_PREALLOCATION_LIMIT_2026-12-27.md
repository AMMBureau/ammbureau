# Round627 — WooCommerce webhook body pre-allocation limit — 27 December 2026

## Merged increment

- PR #837 merged as `96663ce7f14163e7c48e3c8686688804577eb8d6`.
- The webhook verifier now measures UTF-8 byte length for string bodies and checks Buffer byte length before allocating a defensive copy.
- Accepted Buffer bodies are still copied before HMAC verification and hashing so later caller mutation cannot change the verified bytes.
- Added a regression test that instruments `Buffer.from` and verifies oversized string and Buffer bodies return `invalid_body` without attempting a copy.

## Verification

- Initial exact-head run [52163164196](https://github.com/AMMBureau/ammbureau/actions/runs/52163164196) exposed a test-harness issue: the instrumentation was installed before constructing the signed fixture, intercepting Node crypto's internal HMAC key setup. This was not a policy failure.
- The test was corrected to construct both fixtures before instrumentation.
- Corrected exact-head workflow [52163256268](https://github.com/AMMBureau/ammbureau/actions/runs/52163256268) passed the WooCommerce webhook security policy suite (15 tests).
- Post-merge workflow status is tracked separately and is not inferred from the PR-head pass.

## Scope boundary

This is bounded-allocation hardening for the pure WooCommerce webhook verifier. It does not provide an authenticated HTTP route, raw-body middleware configuration, durable inbox, database uniqueness/CAS lease, replay persistence, transactionally coupled domain mutation and outbox, MAC vault adapter, or live WooCommerce connection. The integration remains non-operational until those capabilities are implemented and verified.

## Programme and release status

Continue the Developer Platform, WordPress, WooCommerce, frontend, MAC/MAD, audit/data-rights and full application recovery tracks in parallel. Do not treat this policy increment as completion of any integration. Production remains **NO-GO**.
