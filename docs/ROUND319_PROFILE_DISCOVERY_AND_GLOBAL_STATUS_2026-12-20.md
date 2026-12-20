# Round319 — member profile and discovery eligibility delivery

**Date:** 20 December 2026  
**Canonical baseline:** `main` at `d52579bc27dd72ca2d020430c07de0b0b67237ab`  
**Release posture:** **NO-GO** — lifecycle and policy contracts do not establish live authenticated application services.

## 1. New modules merged

| PR | Merge commit | Module | Contract delivered |
|---|---|---|---|
| #265 | `8f09c828f98bb111cce94577b12e8e59d84aca99` | Member profile lifecycle | Draft edits, review submission, approval/change request, publication, visibility, pause/resume, safety hide and archive |
| #266 | `b53037b366d689a0bc5d746ce369b6539892a47f` | Discovery eligibility | Tenant, consent, age verification, country availability, block, safety hold, visibility and active-introduction eligibility gates |

Both PRs passed their PR-head frontend navigation, frontend build/test and recovery-governance checks. Post-merge frontend build/test and recovery-governance checks passed on #266's main commit (runs #50679228248 and #50679228167). PR #265 post-merge frontend and recovery checks also passed on #265's main commit (runs #50679189871 and #50679189843).

## 2. Member profile lifecycle

The pure contract in `frontend/src/memberProfileLifecycle.mjs` covers:
- Member-owned draft edits with an explicit editable-field allowlist.
- Submission to review only when required fields, age/identity verification and active consent are present.
- Reviewer approval or change requests, with self-review prohibited.
- Publication and visibility selection.
- Member pause/resume, safety-staff hide and member archive.

The helper stores changed field names, not profile content. It does not provide field-level server validation, authenticated profile APIs, media authorization, consent persistence or atomic audit transactions.

## 3. Discovery eligibility policy

The pure policy in `frontend/src/discoveryEligibilityPolicy.mjs` rejects discovery when:
- A participant is invalid, inactive, unpublished or self-matched.
- The profile is private or the requested visibility condition is not met.
- Tenant discovery is disabled for cross-tenant candidates.
- Either participant lacks active discovery consent.
- Age eligibility or age verification is absent.
- The country service is unavailable.
- A block check is not clear or a safety hold exists.
- Member preferences exclude the candidate or an active introduction already exists.

The policy explicitly avoids inferring religion, ethnicity, health, sexuality or other sensitive traits. Trusted facts must be derived by authenticated server services; browser-provided flags are not authorization. This is not a live search endpoint, ranking system or database query implementation.

## 4. Whole-ecosystem global research and current implementation

The authoritative research baseline is [Round315](./ROUND315_GLOBAL_ECOSYSTEM_RESEARCH_AND_PARALLEL_REMEDIATION_2026-12-20.md), with earlier foundations in [Round290](./ROUND290_GLOBAL_ECOSYSTEM_RESEARCH_AND_IMPLEMENTATION_AUDIT_2026-12-20.md). The research covers:
- Marriage-first competitor and product patterns, Wali/family journeys and bureau/chapter operations.
- EU GDPR/DSA and African jurisdiction examples, including Kenya, Nigeria, Uganda and South Africa.
- ODDA safety standards, OWASP ASVS 5.0, multi-tenant security and API risks.
- WCAG 2.2, localisation, Arabic RTL and global country-launch controls.
- NIST AI RMF, GenAI Profile and OWASP AISVS agent security.
- MAC/MAD, billing, membership, audit, privacy, analytics, platform reliability and production acceptance.

Main now contains tested lifecycle/policy contracts for introductions, Wali consent, profile lifecycle, discovery eligibility, verification/appeals, private messaging/media, support, safety/moderation, notifications, member consent, data rights, membership entitlements, invoices/refunds, chapter membership/events, tenant lifecycle, MAC deployment planning, autonomous-agent policy/execution and provider webhook processing.

These contracts are source-level implementation and regression evidence. They are not complete authenticated workflows or production acceptance.

## 5. Remaining integration priorities

1. **P0 source recovery:** reconcile Round20/Iteration16 path-by-path; recover exact Round68, Round129–131, Round161–163 and Round72–76 payloads; resolve Round221 patch identity mismatch.
2. **P0 integrated build:** restore authentic root package manifest, lockfile, TypeScript project, full frontend source, server bootstrap, route/service/worker graph and reproducible integrated build.
3. **P1 authenticated member journey:** registration, email verification, password recovery, MFA/passkeys, sessions, profile CRUD, privacy preferences, discovery queries, saved searches, introductions and Wali/family.
4. **P1 trust and communications:** live verification evidence storage, moderation, appeals, encrypted messaging/media, notifications, support queues and safety operations.
5. **P2 organization and commerce:** durable tenant/chapter membership, event capacity and attendance, invoices/payments/refunds, subscriptions, entitlement middleware and finance reconciliation.
6. **P2 privacy and audit:** transactional audit/outbox, erasure executor, legal holds, retention, backup propagation and deletion receipts.
7. **P3 MAC/MAD and agent:** secret vault, Vercel/Namecheap/Bluehost adapters, environment sync, releases, backup/restore, authenticated agent tools, signed approvals, sandbox, atomic budgets and monitoring.
8. **P4 global readiness:** WCAG 2.2 AA verification, localisation/RTL, country-specific legal review, support readiness, observability and incident response.
9. **Operational acceptance:** disposable/live staging MongoDB, browser E2E, cross-tenant negative tests, CSRF/CSP/proxy controls, MFA/session revocation, backup/restore and rollback drills.

## 6. Repository governance and release posture

Main branch protection remains disabled (`protected: false`). A repository administrator must enable branch protection/rulesets and required status checks; the connected GitHub integration cannot change these administrator settings.

Five historical recovery/design drafts remain open: #149, #37, #43, #59 and #60. They retain provenance or byte-integrity holds and must not be merged as application source.

Production remains **NO-GO**. No secrets or member personal data are committed. A green frontend workspace and domain-contract CI do not prove the integrated root application, live authenticated APIs, durable database transactions, provider execution or operational readiness.
