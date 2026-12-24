# Round464 — backend Wali consent expiry and scope persistence

**Date:** 24 December 2026  
**Base:** `dd7657f633f6c324382442b684f8b07de81eabd2` (Round463 merged)  
**Source lineage:** Reconciles the implementation previously held in stale PR #458 onto the current main baseline; no stale branch overlay.

## Changes
- Persist member-approved Wali consent scopes using a fixed allowlist.
- Persist explicit `consentExpiresAt` alongside legacy `consentAt`.
- Add tenant-aware `hasActiveConsent(scope, tenantId, now)`; it fails closed for missing/invalid dates, expired consent, wrong tenant, non-connected relationships and unrequested/ungranted scopes.
- Add a dependency-free source-contract test and wire it into tenant-query-safety CI.
- Preserve stale PR #458 as historical lineage; this current-main PR is the merge candidate.

## Compatibility and safety
Legacy connected relationships without explicit expiry evidence fail closed in this helper. They require a controlled migration or renewed consent before Wali-authorized actions can rely on this check. No bulk migration is performed here. The helper does not establish identity, guardianship, relationship or religious authority; it records member-controlled scopes only.

The helper is not route authorization. Authenticated routes and workers must derive actor/tenant/scope from trusted server context, call the helper before every Wali-authorized operation, and propagate expiry/revocation to caches and queued jobs.

## Validation boundary
The included test inspects source contracts; it does not compile TypeScript or execute Mongoose. MongoDB-backed model tests, schema migration, authenticated route/worker integration and adversarial end-to-end acceptance remain required. Production remains NO-GO.
