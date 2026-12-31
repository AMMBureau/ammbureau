# Round837 — erasure-preview legal-hold result bound — 31 December 2026

## Merged implementation

PR [#1132](https://github.com/AMMBureau/ammbureau/pull/1132) merged into main as `c5f29f18f121e31285751b0902424a85a507f014`.

The tenant-scoped active legal-hold query in `server/dataRightsErasurePreviewService.mjs` now enforces both:
- MongoDB server-side execution deadline: `maxTimeMS(10_000)`.
- Database result cardinality: `limit(MAX_HOLDS + 1)`, currently 101 rows to detect an overflow beyond the 100-hold application cap.

The adapter fails closed if it cannot apply the result limit, execution deadline or session chain. Regression tests assert the exact limit and deadline and verify that a missing limit capability prevents plan creation and audit success.

## Exact-head verification

All required checks passed on PR head `d3c3bf3f60574ffc45337d6d0c531a2a510ddd58`:
- Audit integrity and data-rights policy: [run 52907174577](https://github.com/AMMBureau/ammbureau/actions/runs/52907174577).
- Frontend build and tests: [run 52907174623](https://github.com/AMMBureau/ammbureau/actions/runs/52907174623).
- Recovery governance, tenant isolation/privacy and recovery artifact integrity: [run 52907174649](https://github.com/AMMBureau/ammbureau/actions/runs/52907174649).

## Scope and safety

This bounds the legal-hold result set before materialization, in addition to the database-side execution deadline. It does not bound connection selection, network latency, external inventory/authorization callbacks or total transaction duration. It does not implement a privacy erasure executor. Erasure remains preview-only; export, deletion, anonymization and retention execution remain disabled.

## Parallel workstreams and release state

Continue frontend responsive/device acceptance, complete authenticated frontend/backend runtime reconciliation, cross-border transfer registry and universal egress enforcement, FMP module integration, MAC/MAD vault and deployment lifecycle, Developer Platform/WooCommerce, independent privacy review and transactional audit/outbox, and historical recovery/97-requirement traceability.

Main branch protection remains disabled (`protected=false`); administrator-only P0 [#1](https://github.com/AMMBureau/ammbureau/issues/1) remains open. All 97 security requirements remain **UNVERIFIED — NOT ACCEPTED**. Physical-device acceptance, complete authenticated runtime and historical recovery lineage remain outstanding. Production remains **NO-GO**.
