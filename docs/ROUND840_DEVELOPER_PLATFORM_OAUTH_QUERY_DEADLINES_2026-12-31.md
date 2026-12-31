# Round840 — Developer Platform OAuth query deadlines — 31 December 2026

## Merged implementation

PR [#1137](https://github.com/AMMBureau/ammbureau/pull/1137) merged into main as `91c1d6f546fb7308fafac4d2e9c091b4e042ada5`.

The tenant-scoped authorization-code lookup in `server/developerOAuthRedemptionService.mjs` and refresh-token credential lookup in `server/developerOAuthRefreshRotationService.mjs` now enforce `maxTimeMS(10_000)` before transaction-session binding. Both fail closed when the injected query adapter cannot enforce the execution deadline or preserve the session chain.

Regression tests assert the exact 10-second bound and prove unsupported adapters abort before credential persistence/audit. OAuth grant, token issuance, one-time consumption, refresh rotation and family-revocation semantics remain unchanged.

## Exact-head verification

All required checks passed on PR head `8ecb54de334688000a63b2caa0f6438b7e9724a0`:
- Developer application registration and OAuth policy: [run 52908565313](https://github.com/AMMBureau/ammbureau/actions/runs/52908565313).
- Frontend build and tests: [run 52908565301](https://github.com/AMMBureau/ammbureau/actions/runs/52908565301).
- Recovery governance, tenant isolation/privacy and recovery artifact integrity: [run 52908565508](https://github.com/AMMBureau/ammbureau/actions/runs/52908565508).

Canonical-main post-merge runs were queued at documentation time:
- Developer application registration and OAuth policy: [run 52908644679](https://github.com/AMMBureau/ammbureau/actions/runs/52908644679).
- Frontend build and tests: [run 52908644756](https://github.com/AMMBureau/ammbureau/actions/runs/52908644756).
- Recovery governance: [run 52908644625](https://github.com/AMMBureau/ammbureau/actions/runs/52908644625).

## Scope and safety

These bounds apply only to the two MongoDB server-side query executions. They do not bound client-authentication or scope-authorization callbacks, connection selection, network latency or complete transaction duration. This patch does not activate external OAuth providers or constitute end-to-end live integration acceptance.

## Parallel workstreams and release state

Continue responsive frontend/device acceptance, complete authenticated frontend/backend runtime reconciliation, accessibility/localization/E2E, transactional audit/outbox, independent privacy review and data-rights execution, cross-border transfer enforcement, FMP, Developer Platform/WooCommerce, MAC/MAD vault and deployment lifecycle, and historical source recovery/97-requirement traceability.

Main branch protection remains disabled (`protected=false`); administrator-only P0 [#1](https://github.com/AMMBureau/ammbureau/issues/1) remains open. All 97 security requirements remain **UNVERIFIED — NOT ACCEPTED**. Physical-device acceptance, complete authenticated runtime and historical recovery lineage remain outstanding. Production remains **NO-GO**.
