# Round633 — WooCommerce store-origin Unicode controls — 27 December 2026

## Merged increment

- PR #849 merged as `3e4c36e7dd96ea97c0c456cb8804dbfa58adc08e`.
- `normalizeHttpsOrigin` now rejects C1 controls, explicit bidirectional formatting controls, and Unicode line/paragraph separators before URL parsing.
- The guard applies to both the trusted store origin and provider-supplied source origin.
- Regression coverage exercises both origin inputs for C1, bidi and Unicode line/paragraph separator code points.

## Exact-head verification

All six exact-head checks passed for corrected PR head `0e20e5c431469994e2d2a21477eddce9dacd87f3`:

- WooCommerce webhook security policy: runs 52203534934 and 52203527443 (16 tests, 16 passed).
- Frontend build: run 52203534723.
- Tenant isolation/privacy contracts, recovery documentation invariants and Round118/Round123 recovery artifact integrity: run 52203534718.

The first draft run `52203459739` failed due to a duplicated expression in the origin guard. The source was corrected before merge; the corrected head's policy and all required checks passed. This failure and correction are retained here for auditability.

## Post-merge verification

Post-merge runs 52203623927 (frontend), 52203623961 (recovery governance) and 52203623940 (webhook policy) all completed successfully.

The parallel WordPress public-text change PR #848 was also verified after merge: all PHP 7.4–8.6 checks, disposable WordPress runtime/Plugin Check/uninstall isolation, tenant/privacy contracts, recovery documentation invariants and recovery artifact integrity passed (run 52203415117 and 52203415076). Its documentation PR #850 post-merge tenant/privacy, recovery documentation and artifact integrity checks also passed.

## Scope boundary

This remains pure webhook-origin policy hardening. Durable inbox persistence, unique replay constraints, authenticated receiver routes, MAC secret retrieval, atomic tenant/store lookup and transaction/outbox processing remain outstanding. Production remains **NO-GO**.
