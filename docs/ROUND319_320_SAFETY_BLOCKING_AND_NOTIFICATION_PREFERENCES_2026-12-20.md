# Round319–320 — safety blocking and notification preference delivery

**Date:** 20 December 2026  
**Canonical baseline:** `main` after PR #273, merge commit `9bdcfdd02e41e7482b369bd2f391ca21063683c`  
**Release posture:** **NO-GO** — pure policy helpers do not establish complete safety or notification services.

## 0. PR #265–#266 — profile and discovery eligibility

- PR #265 member-profile lifecycle merged at `8f09c828f98bb111cce94577b12e8e59d84aca99`: draft edits, review submission, approval/change request, publication, visibility modes, pause/resume, safety hide and archive.
- PR #266 tenant/consent-aware discovery eligibility merged at `b53037b366d689a0bc5d746ce369b6539892a47f`: fail-closed eligibility checks for tenant, consent, age verification, country availability, blocks, safety holds, chapter visibility and introduction state.
- Both PRs passed navigation, frontend build/test and recovery-governance checks; both post-merge frontend and recovery checks passed.

Remaining runtime work: authenticated profile APIs, trusted verification/consent derivation, database discovery queries, persisted search, ranking and query-level privacy enforcement.

## 1. PR #271 — member blocking lifecycle

Merge commit: `315244a02222d2373773424b61ede7ef155b887a`

Files:
- `frontend/src/memberBlockingLifecycle.mjs`
- `frontend/src/memberBlockingLifecycle.test.mjs`

Delivered contract:
- Member-controlled block creation and revocation.
- Tenant and target-tenant checks.
- Self-block and duplicate active-block rejection.
- Only the original blocker may revoke the block.
- Audit references and reason codes.
- Bilateral block lookup so either direction is treated as blocked.

Remaining runtime work: enforce blocks consistently in database discovery, introductions, messaging, media access, search and notification fanout. The helper is not an authenticated service or a database query interceptor.

## 2. PR #272 — notification preference lifecycle

Merge commit: `103e0c12879d3444039ff4cc61ddb2241cb5f995`

Files:
- `frontend/src/notificationPreferenceLifecycle.mjs`
- `frontend/src/notificationPreferenceLifecycle.test.mjs`

Delivered contract:
- Per-category and per-channel preferences for email, push, SMS and in-app.
- Member/tenant ownership checks.
- Opt-out support for marketing and product updates.
- At least one enabled channel retained for essential billing, security, safety and legal notices.
- Channel-specific preferences remain authoritative: a disabled channel is never treated as enabled merely because another essential channel is configured.
- Audit references and invalid category/channel rejection.

Remaining runtime work: provider delivery, lawful-notice policy, quiet hours, suppression, outbox persistence, delivery receipts, bounce/complaint handling and notification preference enforcement across all producers.

## 4. PR #273 — private saved-search lifecycle

Merge commit: `9bdcfdd02e41e7482b369bd2f391ca21063683c6`

Files:
- `frontend/src/savedSearchLifecycle.mjs`
- `frontend/src/savedSearchLifecycle.test.mjs`

Delivered contract:
- Private saved-search creation, update, pause, resume and deletion.
- Requires active member identity, same-tenant ownership and active discovery consent.
- Enforces quota and idempotency key.
- Validates country/language codes and age range.
- Rejects unknown filter dimensions, including unapproved sensitive fields.
- Requires audit lineage and version increments.

Remaining runtime work: authenticated API persistence, consent enforcement, query execution, quota concurrency, scheduling, notifications and transactional audit.

## 5. Verification

All five PR heads (#265, #266, #271, #272 and #273) passed:
- Frontend build and Node test suite.
- Frontend navigation unit tests.
- Tenant isolation/privacy contract tests.
- Recovery documentation invariants.
- Round118/Round123 recovery artifact integrity.

Post-merge frontend build/test and recovery-governance checks passed for all five merge commits. These results establish only the isolated workspace and pure helper contracts.

## 6. Integration checklist

1. Derive block and preference writes from authenticated sessions and tenant context.
2. Persist block and preference state with transactional audit references.
3. Enforce bilateral blocks before discovery results, introduction creation, message send/delivery, media access and notification fanout.
4. Apply notification preferences in every notification producer and worker; preserve mandatory legal/security delivery through an enabled channel.
5. Implement provider adapters, quiet-hour/time-zone policy, retries, delivery receipts, unsubscribe and bounce/complaint handling.
6. Add adversarial race tests for block/unblock versus message send, discovery and notification dispatch.
7. Add authenticated browser journeys, accessibility checks and live tenant-isolation acceptance.

**Production remains NO-GO.**
