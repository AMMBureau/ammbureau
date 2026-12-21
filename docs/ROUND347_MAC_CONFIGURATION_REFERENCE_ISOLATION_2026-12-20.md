# Round347 — MAC configuration reference isolation

**Date:** 20 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Merged implementation:** PR #320  
**Merge commit:** `2f30a61477990d4292645221cfb72ab63c4f9cda`

## Finding

The provider-neutral deployment plan contract validated that secret/configuration references were syntactically valid, but did not require their tenant and environment path to match the deployment plan. A well-formed reference could therefore name another tenant or environment.

## Change merged

PR #320 updates `frontend/src/deploymentProviderContract.mjs` to:

- Validate tenant identifiers against a bounded path-safe character set.
- Require secret/config references to use the plan's exact tenant and environment prefix.
- Reject unsupported reference schemes, empty targets, empty path segments, dot segments and traversal segments.
- Preserve reference-only handling; secret values are not fetched or copied into plans.

Regression tests cover cross-tenant references, cross-environment references, empty targets, empty path segments, invalid tenant path segments and a valid production plan whose references are explicitly production-scoped.

The production-plan test fixture was updated because production references must themselves be scoped to production; this is a fixture correction, not a weakening of production release gates.

## Verification

The exact final PR head was `6198d2f5a15530ee90d6d1b57be481f708624450`. All five PR-head checks passed:

- Tenant isolation and privacy contract tests.
- Recovery documentation invariants.
- Frontend build.
- Round118 and Round123 recovery artifact integrity.
- Frontend navigation unit tests.

PR #320 was then squash-merged as `2f30a61477990d4292645221cfb72ab63c4f9cda`.

## Boundaries

This is a provider-neutral plan-validation contract. It does not implement a secret vault, retrieve secret values, authenticate provider credentials, synchronize remote environment variables, deploy workloads, configure DNS, or perform rollback. MAC/MAD remains a planning foundation until those adapters and authenticated workflows exist.

## Whole ecosystem status

The global research baseline remains in Round326 and Round333; the latest implementation audit is Round344; Round346 records agent safety and recovery archive verification. The principal release blockers remain complete frontend recovery/integration, full backend/API/worker runtime, durable agent orchestration, MAC vault/provider adapters, privacy erasure execution, authenticated end-to-end testing, accessibility/localization, backup/restore and staging evidence.

All 97 requirements remain UNVERIFIED — NOT ACCEPTED pending requirement-level implementation, test and runtime evidence. Production remains **NO-GO**.
