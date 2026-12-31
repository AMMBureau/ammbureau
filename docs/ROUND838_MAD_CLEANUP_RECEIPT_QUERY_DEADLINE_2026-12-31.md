# Round838 — MAD cleanup receipt query deadline — 31 December 2026

## Merged implementation

PR [#1134](https://github.com/AMMBureau/ammbureau/pull/1134) merged into main as `7bb3093986516d7dc2874c61b64d5b6a046e99cf`.

The tenant-scoped demo-cleanup receipt idempotency lookup in `server/demoCleanupReceiptRecordingService.mjs` now applies `maxTimeMS(10_000)` before attaching the active tenant transaction session. The service fails closed when the injected query adapter cannot enforce the deadline or preserve the session chain.

Regression tests assert the exact 10-second bound and prove that an adapter without deadline support causes transaction abort before receipt or audit persistence.

## Exact-head verification

All required PR-head checks passed on `e1773a4e2c9ede1881cfc778ce117079f07af55f`:
- MAD cleanup inventory/receipt policy: [run 52907778471](https://github.com/AMMBureau/ammbureau/actions/runs/52907778471).
- Tenant isolation/privacy and recovery artifact/documentation checks: [run 52907778472](https://github.com/AMMBureau/ammbureau/actions/runs/52907778472).
- Frontend build and tests: [run 52907778496](https://github.com/AMMBureau/ammbureau/actions/runs/52907778496).

## Scope and safety

This change bounds only the server-side execution time of the receipt idempotency lookup. It does not bound connection selection, network latency or complete transaction duration. MAD receipt recording remains an evidence/receipt operation; it does not execute demo cleanup or delete records.

## Documentation corpus baseline

After Round837 was merged, canonical-main documentation validation passed:
- 729 text files scanned.
- 703 eligible documentation files and 703/703 catalogue entries.
- 1,002 local links checked; zero unresolved.
- Zero high-confidence secret-pattern findings.
- 24 public pages and four official destinations validated, including owner-supplied channel and Metricool privacy checks.

This is automated integrity/secret-pattern/link validation, not semantic review of every historical document, source archive or recovery artifact.

## Parallel workstreams and release state

Continue responsive frontend/device acceptance, full authenticated frontend/backend runtime reconciliation, independent privacy review and data-rights execution, transactional audit/outbox, cross-border transfer registry and universal egress enforcement, FMP, Developer Platform/WooCommerce, MAC/MAD vault/deployment lifecycle, and historical source recovery/97-requirement traceability.

Main branch protection remains disabled (`protected=false`); administrator-only P0 [#1](https://github.com/AMMBureau/ammbureau/issues/1) remains open. All 97 security requirements remain **UNVERIFIED — NOT ACCEPTED**. Physical-device acceptance, complete authenticated runtime and historical recovery lineage remain outstanding. Production remains **NO-GO**.
