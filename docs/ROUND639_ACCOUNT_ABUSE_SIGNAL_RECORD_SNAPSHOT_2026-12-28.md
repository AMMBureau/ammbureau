# Round639 — account-abuse signal record snapshot hardening — 28 December 2026

## Summary

PR [#862](https://github.com/AMMBureau/ammbureau/pull/862) merged to `main` as `a79f90f2eeca7a85e77e69c8df6c528c1689827c`.

The account-abuse triage policy now snapshots each signal record from own enumerable data-property descriptors before evaluating its fields. It rejects inherited, accessor-backed, custom-prototype, malformed, and hostile/revoked Proxy records without executing ordinary property getters. Hostile reflection failures are normalized to a stable `TypeError`; a private `WeakSet` identifies policy-generated validation errors without performing unsafe `instanceof` or property reads on attacker-thrown objects.

Regression coverage includes hostile `getPrototypeOf`, `ownKeys`, and `getOwnPropertyDescriptor` traps; revoked proxies (including a revoked proxy thrown by a trap); and a Proxy `get` trap that must not execute. Existing validation behavior for missing fields, unknown fields, accessors, inherited fields, and Object.prototype pollution is preserved.

## Verification

The corrected PR head `5b435de58e82f8d77e09d981140ded5253f48683` passed all five exact-head checks:

- `account-abuse-risk-policy`
- `Tenant isolation and privacy contract tests`
- `frontend-build` (TypeScript/Vite build and frontend contract suite)
- `Recovery documentation invariants`
- `Round118 and Round123 recovery artifact integrity`

An initial candidate run exposed a hostile-revoked-proxy error-classification bug and corresponding compatibility failures in the broader policy suite. The branch was corrected and the complete exact-head suite rerun successfully before merge.

All five post-merge checks also passed on `a79f90f2eeca7a85e77e69c8df6c528c1689827c`, including the account-abuse policy, frontend build, tenant/privacy contracts, recovery documentation invariants, and recovery artifact integrity.

## Scope and limitations

This is policy-level input hardening only. The policy remains explainable, evidence-backed triage for trained human review; it does not block, suspend, verify, penalize, or automatically enforce action against any account. This change does not add authenticated abuse-signal ingestion routes, evidence persistence, case-management workflow, reviewer tooling, monitoring, or live multi-tenant runtime acceptance.

The policy must continue to exclude protected traits and inferred personal characteristics. Signal weights and thresholds were not changed.

## Whole-ecosystem delivery status

This incremental change does not close the larger AMMB delivery gates:

- The frontend remains a preview/workspace boundary; the passing frontend workflow is not proof of a complete authenticated product or production application.
- Data-rights lifecycle policies do not constitute authenticated review/approval routes, durable transactional audit/outbox, or an erasure executor.
- Developer Platform and WooCommerce policy foundations do not establish complete OAuth/runtime, persistent integration lifecycle, provider delivery, or MAC-backed secret provisioning.
- MAC/MAD source recovery, vault-backed provisioning, environment synchronization and release orchestration remain incomplete.
- AI/Telegram shared-agent provisioning and runtime acceptance remain incomplete.
- Round20/Round23/Iteration16 reconciliation and the missing distinct Round68 322-file payload remain recovery gates; incomplete evidence PRs must not be promoted as canonical source.
- The 97-requirement traceability register remains UNVERIFIED — NOT ACCEPTED; live MongoDB/API/browser, cross-tenant runtime, accessibility/localization, operational monitoring/backup/restore and staging acceptance remain open.

## Repository governance and release gate

The current `main` branch metadata still reports `protected: false` and required status-check enforcement off. Issue #1 remains the administrator action for enabling branch protection/rulesets. The connected GitHub integration cannot configure this setting; no bypass was attempted.

Production remains **NO-GO** until source lineage, branch governance, reproducible full-application build, authenticated runtime, tenant isolation, privacy/data-rights execution, integrations, deployment controls, monitoring, rollback and staging acceptance are evidenced.

This report records the specific change and verification above; it does not mark the wider ecosystem complete.
