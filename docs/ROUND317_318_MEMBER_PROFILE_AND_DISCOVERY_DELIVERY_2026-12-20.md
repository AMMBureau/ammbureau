# Round317–318 — member profile and discovery delivery

**Date:** 20 December 2026  
**Canonical baseline:** `main` after PR #266, merge commit `b53037b366d689a0bc5d746ce369b6539892a47f`  
**Release posture:** **NO-GO** — these pure contracts do not establish authenticated profile/discovery services.

## 1. PR #265 — member profile lifecycle

Merge commit: `8f09c828f98bb111cce94577b12e8e59d84aca99`

Files:
- `frontend/src/memberProfileLifecycle.mjs`
- `frontend/src/memberProfileLifecycle.test.mjs`

Implemented contract:
- Draft edits with allowlisted field identifiers.
- Review submission gated by required-field completeness, age/identity verification and active consent.
- Reviewer approval or change request with separation from the profile subject.
- Publication and visibility modes: private, members, same chapter and introduced-only.
- Member pause/resume, safety-staff hide and member archive.
- Tenant scope and audit-event reference requirements.

The helper records changed field names, not profile content. It does not implement profile CRUD, field-level content validation, secure image storage, authenticated API enforcement, consent persistence or atomic audit transactions.

## 2. PR #266 — discovery eligibility policy

Merge commit: `b53037b366d689a0bc5d746ce369b6539892a47f`

Files:
- `frontend/src/discoveryEligibilityPolicy.mjs`
- `frontend/src/discoveryEligibilityPolicy.test.mjs`

Implemented fail-closed eligibility gates:
- Viewer and candidate profile state.
- Candidate visibility mode.
- Same-tenant default; cross-tenant discovery only when explicit trusted policy enables it.
- Both parties' active discovery consent.
- Age eligibility and age-verification facts for both parties.
- Country service availability.
- Block checks, safety holds and member preference exclusions.
- Same-chapter and accepted-introduction visibility restrictions.
- Existing active introduction suppression.

The policy explicitly avoids inferring religion, ethnicity, health, sexuality or other sensitive traits. Its facts must be derived by trusted server services; browser-supplied flags are not authorization. It does not query MongoDB, calculate age, rank members or determine legal basis.

## 3. Verification

Both PR heads passed:
- Frontend navigation unit tests.
- Frontend build and test suite.
- Tenant isolation/privacy contract tests.
- Recovery documentation invariants.
- Round118/Round123 recovery artifact integrity.

Post-merge frontend build/test and recovery-governance checks passed for the observed merge commits:
- PR #265 merge commit: frontend build/test and governance run completed successfully.
- PR #266 merge commit: frontend build/test and governance run completed successfully.

These tests verify the isolated frontend workspace and pure lifecycle/policy contracts. They do not prove authenticated browser journeys, API authorization, persistent profile state, database query filtering or production runtime.

## 4. Remaining integration

1. Integrate profile APIs with trusted session identity, tenant scope, field validation, secure media and member privacy preferences.
2. Persist profile versions, review decisions and consent state transactionally with audit events.
3. Derive discovery facts server-side from current account, verification, country availability, consent, blocks, safety cases and introduction records.
4. Enforce eligibility inside database query construction and again before returning results; do not rely on frontend filtering.
5. Add adversarial cross-tenant, block, revocation-race, age-eligibility and safety-hold tests.
6. Add authenticated browser journeys, saved-search persistence, pagination, performance controls and accessibility tests.
7. Reconcile these modules with recovered Round20/Iteration16 application source before broader source integration.

**Production remains NO-GO.**
