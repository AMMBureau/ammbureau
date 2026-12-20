# Round320–321 — saved search, member blocking and notification preferences

**Date:** 20 December 2026  
**Canonical baseline:** `main` at `9bdcfdd02e41e7482b369bd2f391ca21063683c6`  
**Release posture:** **NO-GO** — these contracts do not establish live search, block enforcement or notification delivery.

## 1. Merged workstreams

| PR | Merge commit | Module | Contract delivered |
|---|---|---|---|
| #271 | `315244a02222d2373773424b61ede7ef155b887a` | Member blocking | Member-controlled block creation, blocker-only revocation and bilateral block lookup |
| #272 | `103e0c12879d3444039ff4cc61ddb2241cb5f995` | Notification preferences | Per-category/per-channel member settings with essential notice channel retention |
| #273 | `9bdcfdd02e41e7482b369bd2f391ca21063683c6` | Saved searches | Private saved-search create/update/pause/resume/delete with consent, quota, version and filter validation |

All three PR heads passed frontend navigation tests, frontend build/test and recovery-governance checks. Post-merge frontend build/test and recovery-governance workflows passed for all three main commits:
- PR #271: runs #50679742724 and #50679742747.
- PR #272: runs #50679777186 and #50679777107.
- PR #273: runs #50679873149 and #50679873184.

## 2. Member blocking

`frontend/src/memberBlockingLifecycle.mjs` supports:
- Creating a block with tenant scope, target tenant binding, no self-block and no duplicate active block.
- Revocation by the original blocker only.
- Bilateral pair checks so either direction prevents interaction.

The helper stores identifiers and reason codes only. The API must enforce block state in discovery, introductions, messaging, media access, search and notification fanout. It is not a database query interceptor or authenticated block service.

## 3. Notification preferences

`frontend/src/notificationPreferenceLifecycle.mjs` supports per-category settings for email, push, SMS and in-app channels across marketing, product updates, introductions, messages, chapter events, billing, security, safety and legal notices.

Billing, security, safety and legal categories must retain at least one enabled channel. However, an essential fallback does not authorize sending through a channel the member explicitly disabled. Provider delivery, legal-notice obligations, quiet hours, suppression and transactional outbox persistence remain server responsibilities.

## 4. Saved searches

`frontend/src/savedSearchLifecycle.mjs` supports private, versioned saved-search creation, update, pause, resume and deletion. It requires active membership, discovery consent, quota capacity, idempotency and audit references. It validates country/language codes and age ranges and rejects unknown filter keys—including unapproved sensitive dimensions—until explicit product/privacy review.

It does not execute search queries, schedule alerts or persist records. Quota concurrency, consent enforcement, query execution and audit transactions remain server-side work.

## 5. Whole ecosystem context

These additions extend the Round315 global research and Round317–319 member journey work:
- Profile review, publication and visibility.
- Discovery eligibility and country availability.
- Saved searches and private member preferences.
- Blocking and safety enforcement.
- Member notification channel preferences.
- Introductions, Wali/family, verification, messaging/media, support and moderation.
- Membership, invoices/refunds, chapters/events, tenants, MAC/MAD and autonomous-agent controls.

The complete global product, privacy, security, accessibility and AI-governance research remains in [Round315](./ROUND315_GLOBAL_ECOSYSTEM_RESEARCH_AND_PARALLEL_REMEDIATION_2026-12-20.md).

## 6. Remaining integration and acceptance

1. Integrate saved-search persistence and query execution into authenticated discovery APIs; enforce consent, quotas and tenant scope in the database.
2. Enforce blocks consistently in every discovery, introduction, message, media, support and notification path, including cross-tenant policy where enabled.
3. Connect notification preferences to durable outbox workers and provider delivery; respect channel opt-outs, quiet hours and legal obligations.
4. Complete profile/discovery APIs, saved-search alerts, search pagination/ranking and browser E2E.
5. Continue Round20/Iteration16 source reconciliation and recover exact missing Round68, Round129–131, Round161–163 and Round72–76 payloads; resolve Round221 provenance mismatch.
6. Restore the authentic root build and full server bootstrap/API/worker graph; test disposable MongoDB, cross-tenant negative cases and privacy erasure.
7. Complete MAC/MAD, billing providers, audit/outbox transactions, backup/restore, monitoring, accessibility and localisation.

## 7. Release posture

Production remains **NO-GO**. Main branch protection remains disabled and requires repository administrator action. No secrets or member personal data are committed. Green frontend/contract CI proves only the tested workspace and pure lifecycle contracts, not live authenticated services.
