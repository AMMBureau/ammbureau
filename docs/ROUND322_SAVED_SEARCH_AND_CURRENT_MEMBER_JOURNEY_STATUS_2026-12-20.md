# Round322 — private saved-search lifecycle and current member-journey status

**Date:** 20 December 2026  
**Canonical merge:** PR #273 at `9bdcfdd02e41e7482b369bd2f391ca21063683c6`  
**Release posture:** **NO-GO** — a saved-search contract is not a live discovery service.

## 1. Verified implementation

PR #273 adds:
- `frontend/src/savedSearchLifecycle.mjs`
- `frontend/src/savedSearchLifecycle.test.mjs`

The contract supports:
- Private saved-search creation for an active member with discovery consent.
- Quota and idempotency gates.
- Versioned updates.
- Pause, consent-gated resume and soft deletion that clears criteria.
- A strict filter allowlist for country/region, age range, languages, marital status, education and occupation categories.
- Country-code, language-code and age-range validation.
- Rejection of unknown filter dimensions, including unapproved sensitive attributes.
- Tenant/owner scope and audit references.

## 2. CI evidence

PR #273 passed all PR-head workflows:
- Frontend build/test run #50679723620.
- Recovery governance run #50679723594.
- Frontend navigation run #50679723560.

Post-merge checks passed on main commit `9bdcfdd02e41e7482b369bd2f391ca21063683c6`:
- Frontend build/test run #50679873149.
- Recovery governance run #50679873184.

The same current mainline also includes:
- PR #271 member-controlled block/revoke and bilateral block lookup, merge commit `315244a02222d2373773424b61ede7ef155b887a`.
- PR #272 per-category/per-channel notification preferences with essential billing/security/safety/legal channel safeguards, merge commit `103e0c12879d3444039ff4cc61ddb2241cb5f995`.
- PR #265 member profile review/publication/visibility lifecycle.
- PR #266 tenant/consent/age/country/block/safety-aware discovery eligibility.

Their CI evidence and runtime boundaries are recorded in [Round319–320](./ROUND319_320_SAFETY_BLOCKING_AND_NOTIFICATION_PREFERENCES_2026-12-20.md) and [Round317–318](./ROUND317_318_MEMBER_PROFILE_AND_DISCOVERY_DELIVERY_2026-12-20.md).

## 3. Runtime boundary

The saved-search helper does not:
- Persist searches in MongoDB.
- Execute candidate queries or apply server-side ranking/pagination.
- Schedule search alerts or send notifications.
- Enforce quota concurrency.
- Read consent from trusted authenticated records.
- Commit audit and saved-search writes atomically.

These are server/API/worker integration requirements. Sensitive search dimensions must not be added without explicit product, privacy and jurisdiction review.

## 4. Remaining work

1. Integrate saved-search CRUD and query execution into authenticated tenant-scoped discovery APIs.
2. Enforce consent, quota, member eligibility, profile visibility, blocks and safety holds in trusted server queries.
3. Add database uniqueness/idempotency and concurrent quota tests.
4. Implement saved-search alert scheduling through the notification outbox and member channel preferences.
5. Add browser E2E for discovery, saved-search updates, pause/resume/delete and preference revocation.
6. Continue source recovery, root build/API integration, authenticated staging and operational acceptance.

## 5. Production posture

Production remains **NO-GO**. Main branch protection remains disabled and requires repository administrator action. No secrets or member personal data are committed. The frontend workspace and domain contracts are CI-verified, but live authenticated discovery, persistence, notification delivery and complete application runtime remain unverified.
