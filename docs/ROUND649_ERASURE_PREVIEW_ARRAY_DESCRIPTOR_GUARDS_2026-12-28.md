# Round649 — erasure preview array descriptor and Date-brand guards — 28 December 2026

## Summary

PR [#881](https://github.com/AMMBureau/ammbureau/pull/881) merged to `main` as `5df49d9d3da0fe432b20d58736051826aae2dde9`.

The erasure preview policy used ordinary `.length` reads after array shape inspection for approval evidence and nested query-update arrays. A Proxy wrapping an array could therefore execute a `get` trap during validation. It also used `instanceof Date`, which may execute a Proxy `getPrototypeOf` trap.

The policy now reads array length only from its own data-property descriptor, validates own-key/index shape, and iterates using the captured length. Date validation uses the intrinsic `Date.prototype.getTime` brand check rather than `instanceof`.

Regression tests verify that approval/query-update array `get` traps and Date Proxy `getPrototypeOf` traps are not invoked. Existing sparse/accessor-array error specificity is preserved.

## Exact-head verification

Exact PR head `b3efc8db2913ddb77d6e485ef846c54c9d9859e4` passed:

- Erasure safeguard policy.
- Lifecycle model legacy-update guards.
- Frontend build.
- Tenant isolation/privacy contract tests.
- Recovery documentation invariants.
- Round118/Round123 recovery artifact integrity.

The first candidate run exposed two assertions relying on legacy error specificity for sparse/accessor arrays. The implementation was adjusted to preserve those established error codes, then the final exact head above passed all checks.

## Post-merge verification

All six post-merge check groups on `5df49d9d3da0fe432b20d58736051826aae2dde9` completed successfully: erasure safeguard policy, lifecycle model legacy-update guards, frontend build, tenant isolation/privacy, recovery documentation invariants and Round118/Round123 recovery artifact integrity.

## Scope and limitations

This is erasure-preview input validation hardening. Erasure remains preview-only. It does not implement an erasure executor, retention automation, live legal-hold source integration, backup propagation, completion receipt execution, or an operational data-rights service.

## Whole-ecosystem release boundary

Round646 documents the separate frontend/persistence data-rights contract mismatch and the missing authenticated route/adapter. Full source recovery/integration, main branch protection, authenticated runtime, MAC/MAD vault provisioning, complete Developer Platform runtime, durable WooCommerce delivery, privacy export/erasure execution, Telegram/shared-agent provisioning and production operations remain open.

The 97-requirement register remains **UNVERIFIED — NOT ACCEPTED**. Main branch protection remains disabled and requires administrator action under issue #1. Production remains **NO-GO** pending source lineage, governance, reproducible full-app build, authenticated runtime, tenant isolation, privacy execution, integration, deployment, monitoring, rollback and staging acceptance.
