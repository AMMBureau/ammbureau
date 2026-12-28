# Round644 — notification outbox worker hostile error classification — 28 December 2026

## Summary

PR [#872](https://github.com/AMMBureau/ammbureau/pull/872) merged to `main` as `43ebc52206c8e6904fdbc08e7c98bb6a0c86d03e`.

The worker record snapshot previously classified errors with `error instanceof TypeError` and read `error.message`. A hostile Proxy thrown from a record reflection trap could cause secondary attacker-controlled prototype/property traps during error classification.

The worker now uses private `WeakSet` branding for policy-generated invalid-record and accessor errors. Arbitrary thrown values are normalized without inspecting their prototype or properties. Accepted record snapshots use a null prototype, preventing inherited fields from becoming part of the transition state.

Regression tests cover hostile `getPrototypeOf`, `ownKeys`, and `getOwnPropertyDescriptor` traps, including hostile thrown Proxy objects whose own traps must never be invoked. Tests also preserve policy-owned validation errors.

## Exact-head verification

Exact PR head `90cf617031a5c38c1f36a0027423211248564103` passed:

- Notification outbox worker policy.
- Notification outbox lifecycle policy.
- Frontend dependency installation, type-check/build and contract tests.
- Tenant isolation/privacy contract tests.
- Recovery documentation invariants.
- Round118/Round123 recovery artifact integrity.

## Post-merge verification

Post-merge checks were queued at report preparation on `43ebc52206c8e6904fdbc08e7c98bb6a0c86d03e` and are pending confirmation:

- Notification outbox worker policy.
- Notification outbox lifecycle policy.
- Frontend build.
- Tenant isolation/privacy contracts.
- Recovery documentation invariants.
- Round118/Round123 recovery artifact integrity.

Do not treat queued or in-progress checks as passed.

## Scope and limitations

This is pure notification worker transition-policy hardening. The worker policy still does not provide database compare-and-set, durable queue execution, provider delivery, distributed-worker exclusivity, or a production notification service. The caller must persist transitions with atomic tenant/status/prior-lease/version predicates.

## Whole-ecosystem release boundary

This policy improvement does not complete AMMB's application or operational ecosystem. Full source recovery/integration, branch protection, authenticated runtime, MAC/MAD vault provisioning, complete Developer Platform runtime, durable WooCommerce delivery, privacy export/erasure execution, Telegram/shared-agent provisioning and production operations remain open.

The 97-requirement register remains **UNVERIFIED — NOT ACCEPTED**. Main branch protection remains disabled and requires repository-administrator action under issue #1. Production remains **NO-GO** pending source lineage, governance, reproducible full-app build, authenticated runtime, tenant isolation, privacy execution, integration, deployment, monitoring, rollback and staging acceptance.
