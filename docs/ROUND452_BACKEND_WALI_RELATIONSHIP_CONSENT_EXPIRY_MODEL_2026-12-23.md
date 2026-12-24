# Round452 — backend Wali relationship consent expiry model — 23 December 2026

## Finding

Round450 fixed expiry checks in the frontend/domain Wali invitation lifecycle, but the canonical backend `WaliRelationship` Mongoose model still persisted only a basic relationship status and `consentAt`. It had no persisted expiry or exact granted-scope fields, so backend consumers had no model-level source for enforcing the same deadline and scope.

## Change

- Add a fixed allowlist of Wali scopes: `review-introductions`, `coordinate-meetings`, and `receive-safety-notices`.
- Persist requested and granted scope arrays.
- Persist `consentExpiresAt` alongside the legacy `consentAt`.
- Add `hasActiveConsent(scope, tenantId, now)` to the Mongoose model.
- The method fails closed unless tenant, connected status, valid consent timestamps, expiry, requested scope and granted scope all agree.
- Legacy connected records without expiry evidence do not pass this new check.
- Add dependency-free source contract tests to Tenant Query Safety CI.

## Important boundaries

This adds backend persistence and a model-level query helper; it does not prove that every API route, worker, cache, notification or queued job calls it. The authenticated server must derive tenant and actor identity, use the method before every Wali-authorized operation, and propagate expiry/revocation. Existing connected records need a controlled migration or fresh consent before they can pass the new helper. No automatic migration or bulk expiry has been run.

The model helper is not identity, guardianship, relationship or religious-authority verification. It records member-controlled scopes only.

## Validation

The new CI test inspects source contracts without compiling or executing Mongoose. MongoDB-backed tests, TypeScript compilation, route/worker integration and adversarial end-to-end tests remain required. Production remains NO-GO.
