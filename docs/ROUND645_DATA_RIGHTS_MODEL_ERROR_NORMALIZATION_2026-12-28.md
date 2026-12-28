# Round645 — data-rights model error normalization — 28 December 2026

## Summary

PR [#874](https://github.com/AMMBureau/ammbureau/pull/874) merged to `main` as `8b61f74090519abccfb66c2d900247bcee456f7c`.

The `DataRightsRequest` Mongoose validation and query-update middleware previously inspected caught values using `error instanceof Error` and `error.message`. A thrown value can be an attacker-controlled Proxy whose prototype/property traps execute during secondary error classification.

The middleware now normalizes lifecycle validation failures to a stable, non-sensitive message and query-update failures to `DATA_RIGHTS_QUERY_UPDATE_FORBIDDEN`, without inspecting the thrown value. A regression source-contract test guards against reintroducing these reads.

## Exact-head verification

Exact PR head `7933e27c201c314f7f4a54e5db99073c4dfb3b4e` passed:

- Data-rights lifecycle policy/model hook.
- Erasure safeguard policy.
- Audit and data-rights policy.

## Post-merge verification

All eight post-merge check groups on `8b61f74090519abccfb66c2d900247bcee456f7c` completed successfully:

- Data-rights lifecycle/model hook.
- Erasure safeguard policy.
- Audit and data-rights policy.
- Lifecycle model legacy-update guards.
- Tenant-query safety.
- Frontend build.
- Tenant isolation/privacy contract tests.
- Recovery documentation invariants and Round118/Round123 recovery artifact integrity.

## Scope and limitations

This is Mongoose model error-normalization hardening. It does not implement authenticated data-rights routes, durable independent approval/processing, transactional audit, export/erasure executors, legal-hold source integration, backup propagation, or live MongoDB crash-recovery acceptance.

The separate frontend transition policy and Mongoose persistence model use different state vocabularies and request-type representations. This report does not claim those contracts have been reconciled; an explicit API/serialization contract and compatibility tests are still required.

## Whole-ecosystem release boundary

Full source recovery/integration, main branch protection, authenticated runtime, MAC/MAD vault provisioning, complete Developer Platform runtime, durable WooCommerce delivery, privacy export/erasure execution, Telegram/shared-agent provisioning and production operations remain open.

The 97-requirement register remains **UNVERIFIED — NOT ACCEPTED**. Main branch protection remains disabled and requires repository-administrator action under issue #1. Production remains **NO-GO** pending source lineage, governance, reproducible full-app build, authenticated runtime, tenant isolation, privacy execution, integration, deployment, monitoring, rollback and staging acceptance.
