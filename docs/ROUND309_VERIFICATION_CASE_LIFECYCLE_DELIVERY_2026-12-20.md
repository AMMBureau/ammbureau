# Round309 — verification case lifecycle delivery

**Date:** 20 December 2026  
**Merge commit:** `078b69c1d29e98f60466813a5190747585d3df2b`  
**PR:** [#251 — Verification review and appeal lifecycle](https://github.com/AMMBureau/ammbureau/pull/251)  
**Release posture:** **NO-GO** — a pure review lifecycle contract does not establish a live identity-verification service.

## 1. Delivered

The merged `frontend/src/verificationCaseLifecycle.mjs` contract covers:
- Reviewer assignment and start of review.
- Requests for additional information with a future due date.
- Member resubmission using opaque evidence references.
- Evidence-referenced approval and rejection.
- Member appeals.
- Independent appeal review with separation from the original reviewer.
- System-only expiry transitions.

## 2. Safeguards

- Tenant scope is required for every transition.
- Reviewers cannot review their own cases.
- Assigned-reviewer checks apply to review decisions.
- Appeals require the member subject and an independent reviewer.
- The original decision-maker cannot hear the appeal.
- Evidence is represented only by opaque references; no identity documents or biometric data are stored by this helper.
- Every transition requires an audit event reference.

## 3. Verification

PR #251 passed:
- Frontend navigation unit tests.
- Frontend build and Node test suite.
- Tenant isolation/privacy contract tests.
- Recovery documentation invariants.
- Round118/Round123 recovery artifact integrity.

Post-merge checks for commit `078b69c1d29e98f60466813a5190747585d3df2b` were queued when this record was created and must be monitored to completion.

## 4. Runtime boundary

This is a pure domain contract, not an identity verification service. Remaining work includes authenticated API routes, durable case persistence, reviewer queues, encrypted evidence storage, document processing, vendor integration, data minimisation, retention/deletion, consent and audit transactions, and live tenant isolation testing.

Biometric and identity vendor processing must receive a specific privacy/legal assessment before deployment. Verification outcomes must be narrowly scoped and clearly disclosed; a completed identity check is not a safety guarantee.

## 5. Remaining ecosystem priorities

1. Recover/reconcile complete frontend/backend source and restore authentic root build configuration.
2. Integrate verification, messaging, support, membership, chapter and existing lifecycle contracts into authenticated tenant-scoped APIs.
3. Implement secure evidence/media storage, moderation, retention and deletion.
4. Complete auth/session/MFA/passkeys, discovery, introductions, Wali and private messaging runtime.
5. Complete MAC/MAD, provider deployment, notification delivery, billing and chapter/event operational workflows.
6. Complete autonomous-agent authenticated execution, approval, audit, budgets and recovery.
7. Validate security, privacy, accessibility, backup/restore, monitoring and rollback in authenticated staging.

Production remains **NO-GO** until integrated application and operational acceptance gates pass.
