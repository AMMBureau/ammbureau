# Round642 — account-abuse signal-array error classification — 28 December 2026

## Summary

PR [#868](https://github.com/AMMBureau/ammbureau/pull/868) merged to `main` as `72d58a5200e5c9811a7d9855bf451d059891d0df`.

The account-abuse risk policy's signal-array snapshot previously classified validation failures using `error instanceof TypeError` and reads of `error.message`. A hostile Proxy thrown from an array reflection trap could therefore trigger additional attacker-controlled traps during error classification.

The policy now brands its own signal-array validation errors in a private `WeakSet`. Catch handling checks only the private brand. Arbitrary and hostile thrown objects are normalized without inspecting their prototypes or properties. Existing policy validation messages are preserved.

Regression tests exercise hostile thrown Proxy objects from array `getPrototypeOf`, `ownKeys`, and `getOwnPropertyDescriptor` traps, and verify that the thrown object's own `getPrototypeOf` and `get` traps are never invoked by classification. Tests also preserve policy-owned validation errors.

## Exact-head verification

The exact PR head `0886d30b5448ce0537a0a52b042e84773ffbb7ac` passed:

- Account-abuse risk policy workflow — run 52211099304.
- Frontend dependency installation, type-check/build and contract tests — run 52211099274.
- Recovery governance workflow — run 52211099385, with tenant isolation/privacy contracts, recovery documentation invariants, and Round118/Round123 artifact integrity all successful.

## Post-merge verification

All five post-merge checks on `72d58a5200e5c9811a7d9855bf451d059891d0df` completed successfully:

- Account-abuse risk policy.
- Frontend dependency installation, type-check/build and contract tests.
- Tenant isolation and privacy contract tests.
- Recovery documentation invariants.
- Round118/Round123 recovery artifact integrity.

The account-abuse policy and frontend workflows are runs 52211162519 and 52211162504; the governance workflow is run 52211162708.

## Scope and limitations

The account-abuse policy remains a human-review-only triage primitive. It does not automatically block, suspend, verify, penalize or otherwise enforce against accounts. Protected traits remain excluded from the accepted signal set.

This change does not add authenticated moderation routes, risk persistence, case management, reviewer assignment, moderation queues, operational monitoring or live abuse-response workflows. Those remain separate implementation and runtime acceptance work.

## Whole-ecosystem release boundary

This policy improvement does not complete AMMB's application or operational ecosystem. Full source recovery/integration, branch protection, authenticated runtime, MAC/MAD vault provisioning, complete Developer Platform runtime, durable WooCommerce delivery, privacy export/erasure execution, Telegram/shared-agent provisioning and production operations remain open.

The 97-requirement register remains **UNVERIFIED — NOT ACCEPTED**. Main branch protection remains disabled and requires repository-administrator action under issue #1. Production remains **NO-GO** pending source lineage, governance, reproducible full-app build, authenticated runtime, tenant isolation, privacy execution, integration, deployment, monitoring, rollback and staging acceptance.
