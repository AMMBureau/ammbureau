# Round491 — tenant-wide model bulk-write bypass protection

**Date:** 24 December 2026  
**Repository:** AMMBureau/ammbureau  
**Status:** Merged in PR #521; no production data changed.

## Finding

The tenant-isolation plugin registered `schema.pre('bulkWrite')` and described tenant bulk writes as disabled. Mongoose Model.bulkWrite does not execute ordinary middleware, so this hook alone does not enforce that claim. PR #517 addressed six lifecycle-protected models with explicit model-static overrides, but other tenant-owned models still depended on the ineffective plugin middleware.

## Remediation candidate

Merged PR #521 extends fail-closed model-static overrides to every schema that applies `tenantIsolationPlugin`:
- `bulkWrite`
- `bulkSave`

A shared policy helper rejects both operations and identifies the model and attempted operation in the error. Tests cover both denials and invalid policy operations. The tenant model registration suite verifies the plugin is applied before each tenant-owned model is compiled and that both model-static overrides are registered in the plugin. Recovery governance executes the policy tests.

## Why this scope

The plugin is the common tenant boundary for tenant-owned models, while the global Tenant registry is intentionally excluded. Applying the guard in the plugin closes the model API gap across the tenant-owned model inventory rather than relying on a hand-maintained list of sensitive models.

## Explicit limitations

- These guards apply to Mongoose model APIs; they do not prevent `Model.collection`, raw MongoDB driver/collection access, connection-level operations, administrator access or alternate connections.
- The existing `schema.pre('bulkWrite')` hook remains in place as documentation/defence-in-depth but is not relied on as the enforcement mechanism.
- This does not replace tenant-scoped service authorization, database credentials/roles, or live MongoDB adversarial integration tests.
- No complete authenticated server bootstrap/routes have been reconciled into main, so runtime tenant isolation remains unaccepted.

## Verification and release

All three exact-head required workflows passed: frontend build/tests, tenant query safety and recovery governance. Post-merge main workflows were queued at the time of this report update and must be checked separately. Live MongoDB replica-set tests and a source-wide direct-driver access audit remain necessary. PR #521 merged as `782df0cc72eafe83fa5f63e680310eb7304bafae`. All 97 requirements remain UNVERIFIED — NOT ACCEPTED. Production remains **NO-GO**.
