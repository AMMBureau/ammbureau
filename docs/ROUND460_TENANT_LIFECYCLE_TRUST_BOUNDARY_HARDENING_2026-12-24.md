# Round460 — tenant lifecycle trust-boundary hardening

**Date:** 24 December 2026  
**Base:** `main` after Round459 merge `be7b8b315c2c8d52356d737f63e35a706a34fb4e`  
**Implementation branch:** `fix/tenant-lifecycle-trust-boundary-record-validation`

## Change

The tenant lifecycle and tenant staff access pure contracts read policy fields from records without first rejecting inherited/custom-prototype objects and accessor-backed properties. This left a class of unsafe inputs not covered by the earlier data-rights/discovery/Wali hardening.

This change applies the shared `assertPlainDataRecord` contract before reading decision inputs:
- Tenant provisioning/activation/offboarding: tenant, command, actor and context; nested readiness evidence is also checked.
- Tenant staff invitation and membership transitions: tenant/membership, command, actor and context.
- Tenant permission evaluation: malformed, inherited or accessor-backed memberships fail closed as `false`.

Regression tests cover inherited actor fields, accessor-backed commands/context/readiness and permission membership checks. The hostile getters are asserted not to execute.

## Scope and limits

This is pure lifecycle-contract hardening. It does not create authenticated server authorization, transactional database enforcement, tenant owner-count concurrency protection, audit-intent/outbox persistence, migrations, live MongoDB tests, worker execution or provisioning APIs. Those remain independent acceptance gates. In particular, pure policy code cannot establish that the actor and tenant were derived from authenticated server state.

## Validation

Exact-head GitHub Actions must pass for frontend build/tests, navigation tests, recovery governance, tenant/privacy contracts and any required checks before merge. No passing result is claimed until observed on the exact final PR head.

## Release decision

Production remains **NO-GO**. No production requirement is accepted by this change.
