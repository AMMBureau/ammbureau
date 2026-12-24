# Round477 — global research refresh, implementation inventory and account-integrity signal hardening

**Date:** 24 December 2026  
**Main baseline after PR #492:** `955d2c422e11ab10c77772301b34e6baf5df4db7`  
**Production:** **NO-GO**  
**Acceptance:** 0/97 production requirements certified; all 97 remain **UNVERIFIED — NOT ACCEPTED**.

## 1. Canonical global research map

The complete 18-domain research map, jurisdiction baseline, standards references and 16-track parallel delivery plan remain in [Round468](./ROUND468_LIVE_WHOLE_ECOSYSTEM_RESEARCH_IMPLEMENTATION_2026-12-24.md). This checkpoint records material regulatory clarifications from the current official-source review.

### 1.1 Uganda — cross-border processing is a release-critical control
The Data Protection and Privacy Act 2019, section 19, and the Data Protection and Privacy Regulations 2021, regulation 30, require an applicable transfer route for personal data processed or stored outside Uganda. Regulation 30 requires the controller/processor to demonstrate equivalent protection or obtain data-subject consent, and restricts onward transfer/processing in a third country without express consent. This must be mapped to actual hosting, support, messaging, analytics, AI processors and subprocessors—not merely the cloud provider's advertised region.

Sources:
- https://ulii.org/en/akn/ug/act/2019/9/eng@2023-12-31
- https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf

### 1.2 Kenya — 2026 ODPC cross-border guidance
The ODPC's September 2026 cross-border transfer guidance describes legal instruments containing appropriate safeguards, recipient-country identification, audit/verification rights, onward-transfer restrictions, data-subject rights, breach notification, deletion/return, and DPIA considerations. Its AI guidance search result also highlights that routing personal data to an offshore AI inference provider can itself be a transfer, including transient processing. Treat the September 2026 cross-border note as the primary current transfer reference; verify the exact AI guidance publication and final version before relying on it in a legal assessment.

Sources:
- https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf
- https://odpc.go.ke/

### 1.3 EU AI Act — application is staged, not a single date
The European Commission's current timeline records the majority of applicable AI Act rules from 2 August 2026, while certain high-risk Annex III rules are scheduled from 2 December 2027 and high-risk AI embedded in regulated products from 2 August 2028 following the Omnibus timeline. The current EU service desk timeline also identifies a 2 December 2026 milestone for certain prohibitions and transition rules concerning synthetic-content transparency. AMMB must classify each AI use by purpose, role, data, and impact; do not label all matching or moderation AI automatically high-risk or automatically exempt.

Sources:
- https://digital-strategy.ec.europa.eu/en/faqs/navigating-ai-act
- https://ai-act-service-desk.ec.europa.eu/en/ai-act/eu-ai-act-implementation-timeline

### 1.4 Identity and application security assurance
Use NIST SP 800-63-4 (final July 2025, implementation resource hub updated October 2026) as an identity-proofing/authentication reference, and OWASP ASVS 5.0.0 as an application security verification baseline. These are engineering targets, not certification or compliance claims.

Sources:
- https://csrc.nist.gov/pubs/sp/800/63/4/final
- https://asvs.owasp.org/
- https://www.w3.org/TR/WCAG22/

### 1.5 Other jurisdiction dossiers remain mandatory
Maintain separate launch assessments for Uganda, Kenya, Nigeria, Ghana, South Africa, UK and EU/EEA. Validate enacted law, commencement, regulator guidance, controller/processor roles, lawful basis, notices, DPIAs, retention, rights execution, transfer routes, breach handling, consumer/payment obligations and local operating capacity with qualified counsel. No market is launch-cleared by virtue of being listed in the country catalogue.

## 2. Global product and operating research — 18 domains

The complete domain-by-domain research is maintained in Round468. The 18 domains are:
1. Global Muslim marriage market and ethical bureau/self-service business model.
2. Competitor benchmark: Muzz, Salams, Pure Matrimony, Nikah.com, SingleMuslim, Muslima, InShAllah, Mawada, Zauj and LoveHabibi; vendor claims must be labelled.
3. Uganda bureau operations and launch.
4. African market expansion: Kenya, Nigeria, Ghana, South Africa and subsequent country dossiers.
5. Diaspora expansion: UK, EU/EEA and later North America.
6. Adult-only marriage-intent governance, consent, non-coercion and safeguarding.
7. Identity proofing, account integrity, MFA, passkeys and recovery.
8. Profiles, privacy, consent, retention, export and erasure.
9. Discovery eligibility, ranking, safety exclusions and member controls.
10. Introductions and member-controlled Wali/family scope, expiry and revocation.
11. Verification, evidence custody, moderation, appeals and escalation.
12. Private communications, media, notification delivery and abuse controls.
13. Payments, subscriptions, refunds, webhook verification and entitlements.
14. Multi-tenant SaaS, chapters, staff roles and data isolation.
15. Bounded autonomous AI agent, tool permissions, human approvals and audit.
16. Tenant-partitioned RAG, provenance, authorization and deletion propagation.
17. MAC/MAD, secret vault, deployment providers, environment sync and rollback.
18. Accessibility, localization/RTL, security, observability, backup and resilience.

## 3. What is implemented on canonical main

### 3.1 Frontend
- React 19/Vite 6 preview workspace; responsive navigation, theme toggle, role preview, keyboard navigation and 249 ISO 3166-1 alpha-2 country/territory catalogue.
- Discover country preferences are browser-local, not account-synchronized or connected to live candidate retrieval.
- Navigation/preview surfaces exist for profile, introductions, Wali/family, verification, reports, services, chapters, events, notifications, MAC, MAD, audit, settings, moderation and support. Presence of a screen/navigation entry does not mean the underlying service is operational.
- PR #490 improves the country result count, scroll affordance and keyboard-focusable result region.

### 3.2 Backend foundations and contracts
- Selected Mongoose models for accounts, members, tenants, introductions, Wali relationships, verification, reports, moderation/evidence/appeals, audit, notifications and data rights.
- Tenant context/scope/query-safety helpers, model-registration tests, privacy projection, account-abuse triage, cross-border transfer policy/assessment adapter, independent data-rights reviewer policy, and Wali consent scope/expiry helper/model.
- Frontend lifecycle contracts and regression tests cover account security, agent policy/execution, chapters/events, data rights, discovery eligibility/preferences, introductions, billing reconciliation/entitlements, member blocking/consent/media/profile, notifications, messaging, support, tenant/staff lifecycle, verification, safety cases and Wali consent.
- CI includes frontend build/navigation, account-abuse policy, tenant/privacy contracts, recovery documentation invariants and historical Round118/123 artifact integrity.

### 3.3 Latest merged increment — PR #492
[PR #492](https://github.com/AMMBureau/ammbureau/pull/492) merged as `955d2c422e11ab10c77772301b34e6baf5df4db7`.
- Account-integrity signal fields must be own enumerable data properties.
- Unknown string and symbol properties are rejected.
- Hidden/accessor-backed fields fail closed without invoking getters.
- Existing allowlisted signals, corroboration, evidence references, deduplication and human-review-only behavior remain.
- The policy does not suspend, block, verify or penalize accounts; it does not implement a live detection/reviewer workflow.
- All five exact-head checks passed. Post-merge checks were still running when this report was prepared; their completion must be verified separately.

### 3.4 Recent preceding increments
- PR #489: rejects custom class instances nested in tenant update payloads; helper-level only.
- PR #490: improves Discover country-list visibility and keyboard access; still preview/local-storage behavior.
- PR #491: records Round476 in README, implementation status and index.
- PR #492: account-integrity signal input hardening.

## 4. Explicit non-implementation / runtime boundary

The following must not be represented as operational merely because models, lifecycle contracts or preview screens exist:
- No verified complete authenticated registration/login/session/MFA/passkey/recovery API flow.
- No complete live profile CRUD/media and consent API.
- No authenticated server-side discovery candidate retrieval/ranking and privacy projection path.
- No complete introduction/Wali orchestration with durable expiry/revocation workers, cache invalidation and live notifications.
- No complete verification vendor/evidence custody, reviewer operations, moderation/appeals and transactional audit runtime.
- No complete private messaging/media service or durable notification delivery/retry/webhook operations.
- No complete chapter/event/service marketplace API and payment lifecycle.
- No live payment provider reconciliation or enforceable entitlement middleware.
- No fully operational tenant provisioning/offboarding, MAC vault, provider adapter, environment sync, deployment orchestration or MAD cleanup executor.
- No durable shared agent queue/worker, authenticated tool runtime, signed approval verification, persistent budget/lease controls, partitioned RAG or verified Telegram webhook lifecycle.
- No authenticated data-rights export/erasure/legal-hold executor, processor propagation or durable completion receipts.
- No full-stack staging acceptance, live MongoDB adversarial tenant testing, restore rehearsal or production deployment evidence.

## 5. Parallel execution plan

Continue the 16 workstreams from Round468: (1) source recovery/provenance, (2) frontend productization, (3) identity/session/MFA, (4) profile/discovery, (5) introductions/Wali, (6) verification/safety/moderation, (7) tenant/privacy/data rights, (8) communications, (9) community/services, (10) billing/entitlements, (11) agent/RAG/Telegram, (12) MAC/MAD/deployment, (13) cross-border governance, (14) quality/accessibility/localization, (15) operations/release assurance, and (16) repository governance.

Each increment must state exact source paths, hashes/PR, exact-head CI, post-merge CI, runtime evidence and remaining blockers. Preserve Round20 comparison baseline and Iteration16 security deltas; no blind overlay of unverified recovery material.

## 6. Release and repository controls
- All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**; no production requirement is certified by this report.
- Production remains **NO-GO**.
- Main branch protection remains disabled; repository administration must configure branch rules/rulesets and required checks.
- No secret values belong in source, logs, examples or documentation. Document secret names and safe handling only.
- Legal research is not legal advice, DPIA approval, transfer approval, certification or launch clearance.
