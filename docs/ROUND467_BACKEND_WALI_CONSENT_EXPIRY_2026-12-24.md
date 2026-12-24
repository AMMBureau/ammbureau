# Round467 — backend Wali consent expiry and scope persistence

**Date:** 24 December 2026  
**Base:** `7f4b509201ddf327d05fb29b4c10f8789ddbc5c0` (Round466 independent data-rights approval merged)  
**Source lineage:** Reconciles the implementation previously held in stale PR #458 and the first current-main attempt #473 onto the latest main without retaining their stale base.

## Changes
- Persist member-approved Wali scopes from a fixed allowlist.
- Persist explicit `consentExpiresAt` alongside legacy `consentAt`.
- Add tenant-aware `hasActiveConsent(scope, tenantId, now)`; it fails closed for invalid/missing timestamps, expiry, wrong tenant, non-connected state, and scopes not both requested and granted.
- Add source-contract tests and include them in tenant-query-safety CI.
- Preserve the existing cross-border and data-rights test coverage in the workflow.

## Compatibility and safety
Legacy connected relationships without explicit expiry evidence fail closed in this helper. They require a controlled migration or renewed consent before Wali-authorized actions can rely on the check. No bulk migration is performed here. The helper does not establish identity, guardianship, relationship or religious authority; it records member-controlled scopes only.

The helper is not route authorization. Authenticated routes and workers must derive actor/tenant/scope from trusted server context, call the helper before every Wali-authorized operation, and propagate expiry/revocation to caches and queued jobs.

## Validation boundary
The included test inspects source contracts; it does not compile TypeScript or execute Mongoose. MongoDB-backed model tests, schema migration, authenticated route/worker integration and adversarial end-to-end acceptance remain required. Production remains NO-GO.
