# Round641 — data-rights reviewer error classification — 28 December 2026

## Summary

PR [#866](https://github.com/AMMBureau/ammbureau/pull/866) merged to `main` as `d7722cf97cda9ee56a0c36727c07f956b7810a14`.

The backend data-rights reviewer identity policy previously identified its own validation errors by evaluating `error instanceof TypeError` and reading `error.message`. Although the classifier caught exceptions from hostile objects, those operations could still invoke attacker-controlled Proxy traps and side effects while classifying a thrown value.

The policy now brands its own reviewer-context validation errors in a private `WeakSet`. Catch handling checks only that private brand. Arbitrary objects, revoked Proxies, and hostile thrown Proxy objects are normalized without inspecting their prototypes or properties.

Regression tests verify that hostile `getPrototypeOf` and `get` traps on thrown Proxy objects are never invoked during error classification, while policy-owned validation codes remain unchanged.

## Verification

The exact PR head `c9dffc1366e3eaa6b3def82e299c207f7b929fc8` passed all nine reported exact-head checks:

- Dedicated data-rights reviewer policy suite
- Audit and data-rights policy suite
- Tenant isolation and privacy contract tests
- Tenant query safety
- Frontend build and contract tests
- Recovery documentation invariants
- Round118/Round123 recovery artifact integrity

The workflow list included duplicate named runs for the reviewer and audit/data-rights suites; all nine check-run records completed successfully.

Post-merge verification was queued at the time this report was prepared and must be checked independently before being described as passed.

## Scope and limitations

This change hardens a pure reviewer identity policy. It does not create reviewer assignment, authenticated authorization middleware, approval/denial routes, server-derived actor context integration, durable decision evidence, transactional audit/outbox, legal-hold enforcement, or export/erasure execution.

Issue #420 remains open until the reconciled backend route/service/worker graph enforces independent review and passes live database and authenticated API/browser tests.

## Whole-ecosystem release boundary

This policy improvement does not complete the AMMB application or privacy workflow. MAC/MAD vault provisioning, complete Developer Platform runtime, WooCommerce operational delivery, Telegram/shared-agent provisioning, full application source reconciliation, and staging/production operations remain separate open workstreams.

The 97-requirement register remains **UNVERIFIED — NOT ACCEPTED**. Main branch protection remains disabled and requires repository-administrator action under issue #1. Production remains **NO-GO** until source lineage, branch governance, reproducible full-application build, authenticated runtime, tenant isolation, privacy execution, integrations, deployment controls, monitoring, rollback and staging acceptance are evidenced.
