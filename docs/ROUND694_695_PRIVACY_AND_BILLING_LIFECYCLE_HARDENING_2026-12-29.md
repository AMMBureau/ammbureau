# Rounds 694–695 — Privacy and billing lifecycle hardening (29 December 2026)

## Summary

This checkpoint records two independent, source-backed lifecycle corrections merged into `main`.

## Round694 — Consent expiry fail-closed correction

- PR #952: https://github.com/AMMBureau/ammbureau/pull/952
- Merge commit: `b44a3a5c43c74a600e4d35e293385e7e001a698d`
- Files: `frontend/src/memberConsentLedger.mjs`, `frontend/src/memberConsentLedger.test.mjs`.
- Defect: `isConsentActive` treated an empty `expiresAt` string as equivalent to no expiry.
- Correction: only `null` and `undefined` represent an unbounded expiry; an empty string is malformed and rejected.
- Exact-head CI passed: frontend navigation tests, frontend build, tenant isolation/privacy contracts, recovery documentation invariants, and Round118/Round123 artifact integrity.
- Tracking: Issue #420 updated with the boundary and remaining requirements.

## Round695 — Invoice due-date and balance validation

- PR #953: https://github.com/AMMBureau/ammbureau/pull/953
- Merge commit: `78048bcd1c761a56c5c32e65dde94ebd64ac3185`
- Files: `frontend/src/invoiceReconciliationLifecycle.mjs`, `frontend/src/invoiceReconciliationLifecycle.test.mjs`.
- Invoice issue and overdue transitions now require canonical UTC ISO timestamps for due dates.
- Noncanonical offset timestamps, date-only strings, impossible calendar dates, and human-readable dates are rejected.
- `invoiceBalance` now snapshots plain data, validates safe non-negative integer minor-unit amounts, enforces paid amount not exceeding total and refunded amount not exceeding paid amount, and rejects accessor-backed records.
- Exact-head CI passed: frontend navigation tests, frontend build, tenant isolation/privacy contracts, recovery documentation invariants, and Round118/Round123 artifact integrity.
- Tracking: Issue #910 updated with the implementation and explicit limitations.

## Scope and non-claims

These changes harden pure lifecycle contracts only. They do not establish authenticated server routes, tenant authorization, persistent consent/invoice services, provider webhook verification, durable idempotency, accounting journal posting, transactional audit/outbox, payment processing, wallet payouts, or live-money FMP operations. No contribution acceptance, investment solicitation, investor onboarding, ROI entitlement posting, wallet registration, or automated payout capability is enabled.

Production remains NO-GO until the authenticated runtime, data persistence, tenant/privacy/security controls, provider integrations, failure recovery, and deployment acceptance gates are independently implemented and verified.


## Round706 — invoice balance requires an explicit total

- PR: pending CI
- Source: `frontend/src/invoiceReconciliationLifecycle.mjs`
- Tests: `frontend/src/invoiceReconciliationLifecycle.test.mjs`

The balance helper no longer treats a missing `totalMinor` property as a legitimate zero-value invoice. It now requires an explicit total and continues to validate safe integer minor units and paid/refunded bounds. Missing optional paid/refunded amounts still default to zero for a newly issued invoice. This is a pure reporting contract; it does not post journals, process payments or move funds.


## Round707 — consent optimistic concurrency

- PR: pending CI
- Source: `frontend/src/memberConsentLedger.mjs`
- Tests: `frontend/src/memberConsentLedger.test.mjs`

Every consent mutation now requires the caller to submit the version it read. A stale expected version fails with `CONSENT_VERSION_CONFLICT`; every successful grant, withdrawal, expiry or supersession increments the version. The policy returns a candidate state only: the persistence service must still commit it with an atomic compare-and-set on tenant and consent-record identity. This does not replace authenticated authorization, durable audit/outbox coupling or jurisdiction-specific lawful-basis review.


## Round708 — notification preference optimistic concurrency

- PR: pending CI
- Source: `frontend/src/notificationPreferenceLifecycle.mjs`
- Tests: `frontend/src/notificationPreferenceLifecycle.test.mjs`

Notification preference mutations now require the record version read by the caller. Stale expected versions fail closed, and each successful mutation increments the version. Essential billing, security, safety and legal categories continue to require at least one enabled channel. The persistence service must atomically compare-and-set tenant, preference record identity and version; this pure policy does not provide durable storage or notification delivery.


## Round709 — member safety block optimistic concurrency

- PR: pending CI
- Source: `frontend/src/memberBlockingLifecycle.mjs`
- Tests: `frontend/src/memberBlockingLifecycle.test.mjs`

New member blocks begin at version zero. Revocation requires the version the caller read and increments it on success; stale revocation attempts fail closed. The repository policy remains a pure lifecycle candidate. The API must persist with tenant-scoped atomic compare-and-set and enforce block state across discovery, introductions, messaging, media and notification fanout.


## Round710 — member profile optimistic concurrency

- PR: pending CI
- Source: `frontend/src/memberProfileLifecycle.mjs`
- Tests: `frontend/src/memberProfileLifecycle.test.mjs`

Every profile lifecycle mutation requires the version read by the caller, rejects stale versions and advances the version exactly once on success. This covers edits, review, publication, visibility, pause/resume, safety hiding and archive transitions. The server must atomically compare-and-set tenant, profile identity and version while committing mutation and durable audit/outbox evidence; this pure lifecycle contract does not provide persistence or authorization.


## Round711 — introduction workflow optimistic concurrency

- PR: pending CI
- Source: `frontend/src/introductionLifecycle.mjs`
- Tests: `frontend/src/introductionLifecycle.test.mjs`

Every introduction transition requires the version read by the caller, rejects stale versions and increments exactly once on success. This protects submission, acceptance/decline, withdrawal, meeting proposal/confirmation/cancellation and completion from concurrent stale writes. The API must atomically compare-and-set tenant, introduction identity and version, enforce block/consent/eligibility checks, and persist audit/outbox evidence in the same transaction. This pure policy does not provide durable persistence or messaging delivery.
