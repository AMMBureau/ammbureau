# Round647 — notification outbox model error normalization — 28 December 2026

## Summary

PR [#877](https://github.com/AMMBureau/ammbureau/pull/877) merged to `main` as `5a2fd885a8ce6b16544d6976790cd945be28ae9d`.

The `NotificationOutbox` Mongoose model previously classified caught lifecycle/query-update errors using `error instanceof Error` and `error.message`. A hostile Proxy thrown from policy reflection could trigger attacker-controlled prototype/property traps during that secondary classification.

The model now uses generic, stable, non-sensitive validation and query-update messages in bare catch blocks. It does not inspect thrown values. A source-contract regression test prevents reintroduction of `instanceof Error` or `.message` reads in these middleware paths.

## Exact-head verification

Exact PR head `7e02f5f0b4829ab28c9330dde0a031d960ea918e` passed all 11 reported check runs, including:

- Notification outbox lifecycle policy.
- Notification outbox worker policy.
- Mongoose lifecycle model legacy-update guards.
- Tenant-query safety.
- Frontend build and contracts.
- Tenant isolation/privacy contracts.
- Recovery documentation invariants.
- Round118/Round123 recovery artifact integrity.

The first candidate run exposed an over-escaped test regex; the test was corrected on the PR branch and all checks were rerun successfully on the final exact head above.

## Post-merge verification

All eight post-merge check groups on `5a2fd885a8ce6b16544d6976790cd945be28ae9d` completed successfully: notification outbox lifecycle policy, notification outbox worker policy, lifecycle model legacy-update guards, tenant-query safety, frontend build/contracts, tenant isolation/privacy contracts, recovery documentation invariants, and Round118/Round123 recovery artifact integrity.

## Scope and limitations

This is Mongoose model middleware error-normalization hardening. It does not provide durable queue execution, database compare-and-set, provider delivery, distributed worker exclusivity, or a production notification service. The caller still needs atomic tenant/status/prior-lease/version predicates.

## Whole-ecosystem release boundary

The separate data-rights frontend/persistence contract mismatch is documented in [Round646](./ROUND646_DATA_RIGHTS_API_CONTRACT_GAP_2026-12-28.md) and remains open. Full source recovery/integration, main branch protection, authenticated runtime, MAC/MAD vault provisioning, complete Developer Platform runtime, durable WooCommerce delivery, privacy export/erasure execution, Telegram/shared-agent provisioning and production operations remain open.

The 97-requirement register remains **UNVERIFIED — NOT ACCEPTED**. Main branch protection remains disabled and requires administrator action under issue #1. Production remains **NO-GO** pending source lineage, governance, reproducible full-app build, authenticated runtime, tenant isolation, privacy execution, integration, deployment, monitoring, rollback and staging acceptance.
