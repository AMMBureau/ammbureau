# AMMB whole-ecosystem global research and live implementation audit

**Audit date:** 20 December 2026 (repository API snapshot includes commits timestamped 21 December UTC)  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Audited branch:** `main`  
**Audited commit:** `f293e9d4cc2d3d3d04b54ee8b881f37782346dec`  
**Scope:** global product research, canonical source inventory, implementation evidence, current open work, parallel execution plan and release decision.

## Executive decision

AMMB has advanced materially beyond the earlier documentation-only recovery state. Canonical `main` contains a React/Vite preview workspace, a separate frontend lockfile and CI, a substantial set of domain lifecycle/policy contracts and selected Mongoose tenant/security foundations. The current recursive tree contains 567 entries: 80 under `frontend/`, 35 under `server/`, 374 under `docs/`, 61 under `recovery/`, plus root and workflow files.

This is not yet a complete integrated marriage-services application. The current `frontend/src/App.tsx` is explicitly a preview shell. The frontend README states that its account, tenant and role controls are preview labels and do not authenticate or authorize; live services are not connected. The server tree contains models and tenant/privacy helpers but no integrated Express application bootstrap or authenticated API runtime. The root has no complete application package manifest; the frontend package and lockfile validate only that isolated workspace.

**Production remains NO-GO.** All 97 individually tracked requirements remain `UNVERIFIED — NOT ACCEPTED` in the canonical traceability register until each has source, test and runtime evidence.

## 1. Global ecosystem research

### 1.1 Product and competitor landscape

Public product material reviewed for this audit illustrates several distinct patterns:

| Reference | Publicly described approach | AMMB research implication |
|---|---|---|
| Muzz | Large-scale Muslim marriage app; detailed faith/lifestyle preferences, selfie/ID verification, photo privacy and optional chaperone participation | Study verification, privacy controls, discovery filters and family-aware communication; do not copy swipe/engagement incentives by default |
| Salams | Marriage, friendship and networking modes; profile attributes, selfie verification, messaging and premium features | Study segmented member journeys, safety signals, communication and membership boundaries |
| Pure Matrimony | Marriage-intentional search, detailed profiles, controlled messaging, Wali involvement and mosque/community partnerships | Strong reference for intentional matching, family involvement and local bureau/chapter relationships |
| Zeegah | Multi-tier verification and guardian-supervised workflow, including invitation and guardian participation | Study explicit guardian onboarding, relationship verification, consent and visibility controls |
| Wali Marriage | Privacy disclosures describe sensitive profile, Wali and biometric verification data | Use as a privacy threat-model reference, not as a reason to collect more sensitive data |

Competitor websites and app listings are self-published product descriptions, not independent evidence that their claims or outcomes have been audited. AMMB should benchmark workflows and safeguards, not marketing claims or unverified success metrics.

### 1.2 Global product requirements

AMMB should differentiate through a coherent, community-centred marriage process:

1. Member registration, verification, privacy consent and profile completion.
2. Intentional discovery with country/region, age, preference and eligibility filters.
3. Saved searches and explainable eligibility decisions.
4. Introduction requests, acceptance/decline and meeting progression.
5. Optional or policy-configured Wali/family participation with independently verified relationships and consent.
6. Private, safeguarded communication and media controls.
7. Identity verification, reports, blocking, moderation, appeals and support.
8. Chapter, mosque/community directory, events and marriage education.
9. Membership, invoicing, payments, refunds and reconciliation.
10. Multi-tenant administration, staff permissions, audit and data-rights workflows.
11. MAC deployment operations and MAD membership/administrative operations.
12. A multi-dimensional autonomous agent with policy gates, human approvals, audit, budgets and safe escalation.

### 1.3 Privacy, security and accessibility baseline

- **GDPR / EU:** apply lawfulness, fairness and transparency; purpose limitation; data minimisation; accuracy; storage limitation; integrity/confidentiality; and demonstrable accountability. Special-category data, including religious-belief information, requires an appropriate legal basis and additional safeguards. Define controller/processor roles, retention, access, export, erasure, legal holds and international transfer mechanisms before launch.
- **Multi-tenancy:** follow OWASP multi-tenant guidance. Tenant identity must be derived from authenticated server context; enforce tenant scoping in database reads/writes, aggregation, cache keys, object storage, queues, rate limits and audit. Test cross-tenant access negatively.
- **Application security:** use OWASP ASVS 5.0 as a verifiable security-control catalogue. Cover authentication, session lifecycle, authorization, input validation, cryptography, API, file handling, logging, privacy and deployment.
- **Accessibility:** target WCAG 2.2 AA across responsive desktop/mobile experiences, keyboard access, focus visibility, semantic controls, screen-reader support, contrast, reduced motion and error recovery. Include manual assistive-technology testing.
- **AI governance:** apply the NIST AI RMF and Generative AI Profile concepts: clear human/AI responsibilities, risk-based review, evaluation, monitoring, documentation, escalation and the ability to restrict high-risk actions.
- **Payments:** use a payment service provider and avoid storing card data. Define webhook signature verification, idempotency, reconciliation, refund controls, access separation and applicable PCI DSS responsibilities with the chosen provider/acquirer.
- **Regional rollout:** create a jurisdiction-by-jurisdiction launch register covering privacy, consumer protection, safeguarding, electronic communications, payment, tax, identity verification and data-residency obligations. Do not assume one global legal configuration is sufficient.

## 2. Live canonical implementation inventory

### 2.1 Repository evidence

The audited `main` tree contains:
- `frontend/package.json`, `frontend/package-lock.json`, Vite and TypeScript configuration;
- `frontend/src/App.tsx`, entrypoint, navigation and country modules;
- frontend lifecycle/policy modules and Node test files for account security, agent execution/policy, chapters/events, data rights, discovery, introductions, messaging, media, members, notifications, billing, safety, tenants, verification and Wali consent;
- `server/models/` for accounts, appointments, audit logs, auth tokens, blocks, chapters, consent, data-rights requests, erasure, events, introductions, members, moderation, notifications, reports, saved searches, tenants, verification and Wali relationships;
- `server/tenantContext.ts`, `server/tenantQuerySafety.mjs`, `server/memberPrivacy.mjs` and validation/index-preflight helpers;
- CI workflows for the frontend build/tests, navigation tests, recovery governance and tenant-query safety;
- a large recovery/documentation evidence inventory.

### 2.2 What has been verified

- Main commit `f293e9d4cc2d3d3d04b54ee8b881f37782346dec` is present and its GitHub signature is verified.
- The latest main push's recovery-governance workflow run `50730483579` completed successfully.
- The frontend build/test workflow run `50730373261` completed successfully on the preceding merged main commit `b12b57b2b705b0149b72c2c858f9debb0aac09a2`.
- The frontend workspace README records a successful isolated build and 10/10 frontend tests for its then-current merged PR head.
- Round348 records agent approval/idempotency binding and five successful PR-head checks. It explicitly limits this to a policy/state-machine contract, not durable execution.
- The current frontend README expressly labels the shell preview-only and describes the live integration work still required.

These CI results are bounded to their named workflows and commits. They do not prove the full product build, integrated API, MongoDB runtime, browser end-to-end workflows or production deployment.

### 2.3 Domain contract inventory

The following source families are present on main as lifecycle or policy contracts:

- Account security and session lifecycle.
- Agent policy, execution, approval and lease lifecycle.
- Chapter membership, service directory, events and attendance.
- Consent ledger and data-rights lifecycle.
- Deployment-provider and MAC planning contracts.
- Discovery eligibility/preferences and saved searches.
- Introductions and Wali consent.
- Invoice reconciliation, membership entitlements and provider webhook inbox.
- Member profile, blocking and media lifecycle.
- Private messaging and notification preference/outbox.
- Safety cases, support cases and verification cases.
- Tenant lifecycle and tenant staff access.

**Interpretation rule:** these are source-level contracts, not proof of complete authenticated APIs, durable storage, external provider execution or user-facing workflows. The agent policy module itself documents that its evaluator does not execute tools and that the trusted service must authenticate, reserve budgets atomically and persist audit/run state before execution.

### 2.4 Requirement acceptance

The canonical `docs/AMMB_97_REQUIREMENT_TRACEABILITY_REGISTER.md` preserves the original 97 requirements and 26 workstreams. Its current acceptance rule is that all 97 requirements remain **UNVERIFIED — NOT ACCEPTED** until row-specific source paths, hashes, tests and runtime evidence are accepted. This remains the governing status; do not infer acceptance from the existence of similarly named modules.

## 3. Remaining work and blockers

### P0 — source recovery, integration and release safety

1. Recover and SHA-256 verify missing historical source archives and exact patch payloads (issue #160).
2. Complete semantic reconciliation of Round20, Round23 and Iteration16, including later privacy/security/MAC changes; do not apply a wholesale archive overlay.
3. Resolve missing Round72–76 exact patch payloads (issue #30) without substituting similarly numbered artifacts.
4. Integrate the complete provenance-verified frontend and matching backend/API in a dedicated review branch.
5. Protect `main`. Issue #1 records that branch protection remains disabled and the connected integration cannot configure it; repository administrator action is required.
6. Reconcile all 97 requirements and 26 workstreams to exact source and acceptance evidence (issue #47).

### P0 — complete member-facing frontend

The current shell is not the complete recovered application. Required work includes:
- full registration/login/email verification/password reset/MFA/recovery/appeals;
- complete profile, privacy, consent, notification, inbox and data-rights journeys;
- discovery, saved searches, introductions and Wali/family workflows;
- verification, safety reports, blocking, moderation, appeals and evidence;
- chapter directory, events, service directory and member support;
- MAC, MAD, audit, tenant and platform administration;
- responsive, accessible and localised states;
- authenticated API wiring, schema validation, loading/empty/error/retry states and browser E2E.

Track through issue #91 and existing frontend evidence records.

### P0 — autonomous agent

Track through issue #90 and issue #103:
- authenticated user/tenant/role context;
- durable run, approval, queue and idempotency stores;
- atomic budget reservations, distributed leases and fencing;
- signed, expiring, independent approvals bound to exact operation parameters;
- allowlisted tools with least privilege, sandboxing and egress controls;
- human escalation, cancel/revoke/kill switch and safe recovery;
- fail-closed audit and immutable execution evidence;
- Telegram as an adapter to the same shared agent, not a separate policy bypass;
- evaluation, adversarial testing, monitoring and incident response.

### P0/P1 — MAC, MAD and operations

Track through issue #110 and issue #3:
- provider-independent provider catalogue and capability model;
- separate registrar/DNS and compute/runtime capabilities;
- Vercel, Namecheap, Bluehost and future provider adapters;
- environment/deployment registry and encrypted secret vault;
- bootstrap secret handling outside the vault it unlocks;
- redacted, approved, idempotent environment synchronization;
- release planning, deployment, health verification and rollback;
- backup/restore, monitoring, alerting and audit;
- demo generation enable/disable, reversible hide/show, selected-batch cleanup and durable fail-closed receipts;
- MAD membership, staff, entitlement and service operations.

Disconnected-provider mode must be an honest dry-run only. Never report provisioning, deployment, DNS change, upload, rollback or deletion as complete unless the provider confirms it.

### P1 — build, backend and security

- Restore a reproducible full-application dependency graph and genuine lockfile (issue #6); do not fabricate dependency metadata or type shims.
- Implement the Express/API bootstrap, authenticated middleware, route/service layer, worker runtime and database migrations.
- Run disposable MongoDB integration and prove tenant isolation for every query/write/aggregation, cache, storage and worker boundary.
- Complete CSRF, CSP, secure cookies, session revocation, MFA/passkeys, distributed rate limiting and RBAC.
- Implement durable fail-closed security audit or transactional outbox (issue #32).
- Verify evidence object lifecycle, legal holds, erasure receipts and crash/retry behaviour (issues #3 and #4).
- Verify notification delivery, provider webhooks, billing and financial reconciliation.

### P1/P2 — ecosystem completion

- Membership plans, billing and financial operations.
- Community chapters, local bureaus, events, service directory and education.
- Global country/territory dataset, locale, language, currency and time-zone policy.
- Search quality, explainability, abuse resistance and fair discovery controls.
- Analytics with aggregation thresholds and privacy-safe metrics.
- Regional legal launch packs, customer support, operational runbooks and incident response.
- Disaster recovery, backup restore drills, release rollback and service-level monitoring.

## 4. Parallel execution plan

Run these workstreams concurrently on isolated branches, with shared contract dependencies and no overlapping unreviewed writes to the same files.

| Lane | Workstream | Primary tracked issue(s) | Exit evidence |
|---|---|---|---|
| A | Historical archive recovery and semantic source reconciliation | #160, #30, #54 | exact hashes, parent chain, per-file reconciliation, replay tests |
| B | Full frontend recovery and operationalisation | #91 | complete source provenance, route inventory, authenticated API wiring, accessibility and E2E |
| C | Backend/API and tenant runtime | #47, #54 | service bootstrap, migrations, disposable DB, cross-tenant negative tests |
| D | Autonomous agent and Telegram adapter | #90, #103 | durable authenticated lifecycle, signed approvals, sandbox, budget/lease/idempotency tests |
| E | MAC/MAD and provider operations | #110, #3, #4 | vault, adapters, redacted sync, demo lifecycle, deploy/rollback/restore evidence |
| F | Privacy, audit and safeguarding | #32, #4 | durable audit/outbox, erasure/legal-hold receipts, evidence lifecycle, incident controls |
| G | Build, CI, accessibility and release engineering | #6, #1 | reproducible clean install/build, required checks, protected main, browser and restore evidence |
| H | Global product, legal and community rollout | #47 | competitor/feature register, country launch packs, jurisdiction review, 97-row traceability |

### Dependency and merge rules

- All lanes preserve the canonical main history and create focused branches/PRs.
- Shared interfaces are agreed before parallel implementation; avoid competing definitions of tenant, actor, member, approval, audit, idempotency and provider capabilities.
- Merge only reviewed, non-draft, exact-head PRs with passing required checks and verified source provenance.
- Do not merge partial archive evidence, draft security candidates or documentation that misrepresents candidate work as operational source.
- Run post-merge checks and update the 97-requirement register with precise evidence.
- Keep secrets, credentials, database URIs, tokens and member data out of source, docs, logs and PRs.

## 5. Current GitHub queue snapshot

Open issues confirmed during this audit include #91 frontend, #90 autonomous agent, #160 archive recovery, #110 MAC, #47 traceability, #103 Telegram, #32 audit durability, #6 full build, #1 branch protection, #30 Round72–76 replay, #54 Iteration16 security, #4 cleanup and #3 MAC demo controls.

Open PRs at the time of inspection:
- #324 Round349 archive identity revalidation — open, non-draft; inspect exact diff/checks before merge.
- #149 Round221 CSRF test evidence — draft, explicitly held because repository-stored patch bytes do not match the reported replay-tested blob.
- #37 audit-integrity transactional-outbox design — draft.
- #43 partial Round29 source evidence — draft, incomplete.
- #59 partial Round130 audit-intent evidence — draft.
- #60 Round131 audit-lineage reconciliation evidence — draft.

Do not merge these drafts merely to reduce the queue. Continue existing issues rather than creating duplicate work items.

## 6. Release gates

Production may be reconsidered only after all of the following are evidenced:

1. Complete, provenance-verified application source and backend integrated.
2. All 97 requirements individually accepted against source, tests and runtime evidence.
3. Reproducible clean install, lockfile, typecheck, frontend and backend production builds.
4. Authenticated browser E2E for every member, Wali, staff, tenant admin, platform admin and moderator journey.
5. Multi-tenant MongoDB/API isolation and negative security tests.
6. MFA/session/CSRF/RBAC, privacy consent, erasure, legal hold and audit durability.
7. Messaging/media safety, moderation, notifications, payments and provider webhooks.
8. MAC vault, provider adapters, environment synchronization, deployment, health check, rollback and demo lifecycle.
9. Agent durable execution, approvals, sandbox, budgets, human escalation, audit and recovery.
10. WCAG 2.2 AA review, localisation, regional legal approval, monitoring, backup and successful restore drill.
11. Authenticated staging acceptance and documented production approval.

## 7. Research references

Public sources reviewed:
- Muzz product overview: https://muzzdating.com/
- Salams product listing: https://apps.apple.com/us/app/salams-halal-muslim-marriage/id965359176
- Pure Matrimony approach: https://purematrimony.com/about-us
- Pure Matrimony privacy policy: https://purematrimony.com/privacy-policy
- Zeegah product overview: https://www.zeegah.com/en
- Wali Marriage privacy policy: https://walimarriage.com/privacy-policy
- European Commission GDPR principles: https://commission.europa.eu/law/law-topic/data-protection/information-and-business-organisations/principles-gdpr_en
- EUR-Lex GDPR text: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
- OWASP Multi-Tenant Application Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- OWASP ASVS: https://owasp.org/projects/asvs
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/
- NIST AI RMF: https://www.nist.gov/itl/ai-risk-management-framework
- NIST Generative AI Profile: https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf

## Final status

AMMB has substantial canonical domain-contract, frontend-preview, CI and security-foundation work. It does not yet have a fully integrated, authenticated and production-verified ecosystem. Continue all parallel lanes, preserve exact provenance, and keep production **NO-GO** until every release gate is met.


## 8. Follow-up repository verification — 20/21 December 2026

The research and audit report was merged to canonical `main` by PR #326 after all three PR-head checks passed:
- Recovery documentation invariants — success.
- Round118 and Round123 recovery artifact integrity — success.
- Tenant isolation and privacy contract tests — success.

PR #326 merge commit: `92ca782d20dcf2e53d6d9275ca1211b9f5698edb`. The immediately preceding archive-identity correction PR #324 was merged at `f7be614ba716e6913b5fe6ea0dce73448c207079`.

A fresh canonical-main inventory after PR #326 contains 568 recursive tree entries. The source boundary remains unchanged: the React/Vite frontend is a preview workspace, `server/` is selected security/model foundations rather than a complete API runtime, and no authenticated end-to-end ecosystem has been certified. PR #326 was documentation-only and does not change application capability status.

Current open P0 work remains concentrated in issues #91 (complete frontend), #90 (autonomous agent), #160 (archive payloads and reconciliation), #110 (MAC deployment control plane), and #47 (97-requirement traceability). Related work remains in #103, #32, #6, #1, #30, #54, #3 and #4. Draft PRs #149, #37, #43, #59 and #60 remain non-mergeable evidence/design candidates; do not merge without exact source provenance and acceptance evidence.

**No new runtime module is certified by this follow-up. Production remains NO-GO.**


## 9. Global market and standards research refresh — 20 December 2026

This refresh adds current first-party competitor material and authoritative standards references. Competitor descriptions are self-reported product claims and should be treated as feature-discovery evidence, not independently verified performance or safety outcomes.

### 9.1 Competitor patterns

- **Muzz** publicly describes profile discovery, user verification, private photos, filters, voice/video features and optional Wali/chaperone participation: https://muzz.com/us/en/ and https://play.google.com/store/apps/details?gl=US&hl=en&id=com.muzmatch.muzmatchapp
- **Salams** publicly describes separate marriage/friendship modes, detailed profiles, selfie verification, privacy/screenshot controls, messaging and paid memberships: https://apps.apple.com/es/app/salams-halal-muslim-marriage/id965359176 and https://play.google.com/store/apps/details?id=com.minderapps.minder
- **Pure Matrimony** publicly describes marriage-focused search, verified profiles, controlled communication, Wali chat and local mosque/community partnerships: https://purematrimony.com/ and https://purematrimony.com/about-us

AMMB opportunity: differentiate through bureau/tenant governance, locally accountable community chapters, consent-centred Wali workflows, transparent verification, privacy-preserving discovery, safeguarding and an audited operational control plane. Avoid copying swipe-based engagement mechanics where they conflict with intentional marriage journeys.

### 9.2 Standards and compliance references

- **GDPR principles:** the European Commission lists lawfulness/fairness/transparency, purpose limitation, data minimisation, accuracy, storage limitation, integrity/confidentiality and accountability: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- **Special-category data:** religious beliefs and biometric data used for unique identification are among GDPR special categories. Establish a lawful basis and applicable Article 9 condition, necessity, explicit notices, minimisation and safeguards before collecting or processing such data: https://commission.europa.eu/law/law-topic/data-protection/information-individuals_en
- **OWASP Multi-Tenant Security Cheat Sheet:** verify tenant context server-side; protect database, cache, storage, asynchronous jobs and onboarding/offboarding; test cross-tenant access and resource exhaustion: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- **OWASP ASVS 5.0.0:** use its versioned security requirements as a traceable design, implementation and test baseline: https://asvs.owasp.org/
- **WCAG 2.2:** use the W3C Recommendation as the accessibility acceptance baseline for desktop and mobile journeys: https://www.w3.org/TR/wcag/
- **PCI DSS:** use the PCI Security Standards Council's current standard and scoping guidance if AMMB stores, processes, transmits cardholder data or can affect the cardholder-data environment. Prefer hosted/tokenized payment-provider flows and keep card data out of AMMB systems: https://www.pcisecuritystandards.org/standards/PCI-DSS/

### 9.3 Research-to-delivery controls

For each target country, maintain a launch assessment covering controller/processor roles, special-category data, lawful basis, international transfers, retention, user rights, consumer protection, safeguarding, electronic communications, payment/tax obligations, identity checks and data residency. Do not treat EU GDPR compliance as a substitute for local legal review elsewhere.

For each global feature, require:
1. a product owner and user journey;
2. a data inventory and purpose/retention decision;
3. a tenant and role authorization model;
4. threat modelling and abuse cases;
5. accessibility and localization acceptance;
6. tests at unit, API, database and browser levels;
7. operational monitoring, support and incident procedures;
8. traceability to the authoritative 97-requirement register.

This research update does not alter implementation status or production gates.


## 10. Competitor safety and privacy-by-design research refresh — 20 December 2026

This supplemental review adds first-party competitor safety material and current European data-protection guidance. Product statements below are self-descriptions, not independent audits. Feature availability and pricing can vary by country, app version and account tier.

### 10.1 Trust, verification and Wali workflow patterns

- **Muzz** describes mandatory selfie verification, manual review when automated matching is inconclusive, reporting/blocking, photo privacy and moderation supported by automated tools. Its public help material says verification selfies are not displayed to other members and are restricted to its trust-and-safety process: https://muzz.com/us/en/help/safety-and-privacy/how-does-muzz-keep-users-safe/ and https://muzz.com/us/en/help/getting-started/what-is-selfie-verification/
- **Pure Matrimony** describes detailed marriage-intent profiles, controlled communication, optional Wali participation, and mosque/community partnerships. Its Wali model emphasizes consent-controlled visibility and the ability for a Wali to view or participate in conversations: https://purematrimony.com/ and https://purematrimony.com/about-us
- **Market comparison caveat:** competitor feature comparisons are useful for identifying user expectations, but AMMB should validate all claims, pricing, availability and actual workflows directly before making product or commercial decisions.

AMMB product implications:
1. Separate identity verification from public profile display. Store the minimum verification evidence, restrict reviewer access, record access, define retention and delete raw biometric material when no longer necessary.
2. Offer explicit, revocable Wali invitations and relationship/authority checks. The member's consent and visibility settings must be enforced server-side, including when a Wali is removed.
3. Treat blocking, reporting, evidence preservation, moderation, appeals and support as one connected safeguarding lifecycle.
4. Detect suspicious behaviour through proportionate signals and human review; avoid opaque automated decisions that can unfairly exclude members.
5. Provide clear photo controls, audience visibility, download/screenshot risk disclosures and abuse-report pathways. Do not promise technical screenshot prevention unless verified on each supported platform.

### 10.2 Updated European privacy-by-design guidance

The European Data Protection Board's February 2026 guidance-at-a-glance reiterates that data protection by design and by default is a continuous obligation. It calls for privacy and security to be incorporated when selecting processing methods and throughout ongoing processing, including asking whether the same purpose can be achieved with less data: https://www.edpb.europa.eu/system/files_en?file=2026-11/edpb-guidelines-at-a-glance-gdpr-data-protection-design-default_en.pdf

The European Commission identifies religious beliefs and biometric data used for unique identification among GDPR special categories. Their processing is generally prohibited unless a valid exception applies, with appropriate safeguards: https://commission.europa.eu/law/law-topic/data-protection/information-individuals_en

Required AMMB design controls:
- Maintain a data inventory that identifies special-category data, purpose, legal basis, Article 9 condition where applicable, recipients, processors, retention and international transfers.
- Use privacy-friendly defaults: private profiles, minimum disclosure, least-privilege staff access, short-lived verification artifacts and no secondary use without a separately assessed basis.
- Perform DPIA screening and a full DPIA where processing is likely to result in high risk, especially for large-scale sensitive data, biometrics, profiling or vulnerable users.
- Make consent specific, informed, recorded and revocable where consent is the chosen legal basis; do not treat consent as a universal substitute for legal analysis.
- Enforce data subject access, correction, export, objection/restriction where applicable, erasure and legally justified retention/holds through auditable workflows.

### 10.3 AI and automated decision governance

For agentic or AI-assisted functions, distinguish low-impact assistance from decisions that affect member visibility, eligibility, verification, moderation, account access or safety. Use human review for consequential or disputed outcomes; provide explanation and appeal routes; test for bias, false positives, prompt injection, data leakage and unsafe tool use. The EU AI Act and GDPR obligations must be assessed by the actual system purpose, role and deployment context rather than by a generic claim that AMMB uses AI: https://eur-lex.europa.eu/eli/reg/2024/1689/2026-07-27/eng

### 10.4 Research-to-implementation backlog additions

Add the following acceptance checks to the relevant requirements and workstreams:
- Verification: reviewer access segregation, retention/deletion, false-match appeal and evidence minimisation.
- Wali: invite, accept, revoke, re-invite, member consent, least-privilege visibility and complete audit.
- Safety: block/report flows, duplicate-account abuse, evidence chain of custody, moderator conflicts and appeal review.
- Discovery: explainable ranking, sensitive-attribute minimisation, fairness evaluation and user controls.
- AI agent: action classification, tool sandboxing, independent approvals, budget limits, kill switch and immutable audit.
- Privacy: DPIA triggers, privacy-default settings, purpose limitation, processor register, transfer assessment and retention automation.

This section is research and requirements refinement only. It does not certify any of these workflows as implemented or operational, and it does not change the production NO-GO decision.


## 11. Global ecosystem research addendum — 20 December 2026

This addendum records a further first-party/platform and regulatory-source check. Marketplace listings are self-published product descriptions and do not constitute independent assurance, market-share evidence or proof that a feature is available in every territory.

### 11.1 Competitor capability signals

- **Muzz**'s current App Store and Google Play descriptions advertise selfie verification, optional ID verification, profile/photo privacy, chaperone/Wali participation, detailed discovery filters, voice/video and voice notes. Treat these as competitor capability signals to validate, not as evidence of AMMB implementation: https://apps.apple.com/us/app/muzz-where-muslims-marry/id969997496 and https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
- **Salams**' current Google Play description advertises detailed profiles, selfie verification, screenshot protection and paid membership tiers. Validate the feature, platform and territory details before using them in comparative product claims: https://play.google.com/store/apps/details?id=com.minderapps.minder
- **Product differentiation opportunity:** AMMB should compete on a complete marriage-service lifecycle—member-controlled Wali consent, accountable local bureaus/chapters, transparent verification and safeguarding, accessible support, auditable privacy rights and community service workflows—not by copying swipe mechanics or making unverified claims about safety.

### 11.2 EU privacy and AI regulatory calendar

- The European Data Protection Board's 2026 guidance-at-a-glance explains that privacy by design/default requires effective safeguards based on risk, state of the art, implementation cost and the nature/scope/context/purposes of processing. It highlights data minimisation, limited retention and need-to-know access. AMMB should convert these into design reviews, DPIA screening, default visibility tests and retention automation: https://www.edpb.europa.eu/system/files_en?file=2026-11/edpb-guidelines-at-a-glance-gdpr-data-protection-design-default_en.pdf
- The European Commission's current AI Act timeline states that most provisions apply from 2 August 2026, while certain high-risk AI system rules have later application dates, including 2 December 2027 for specified Annex III systems and 2 August 2028 for specified product-related systems. AMMB must classify each AI use by intended purpose and role; it must not assume every recommender or assistant is automatically high-risk, nor assume that later high-risk dates postpone already-applicable AI literacy, prohibited-practice, GPAI or transparency duties: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai and https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act
- The European Commission's GDPR principles page reiterates privacy by design/default, data minimisation and restricted access. These controls are especially material to AMMB because religious-belief information and certain biometric processing can engage special-category protections: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- WCAG 2.2 remains the W3C Recommendation for current accessibility acceptance. AMMB should test the actual journeys—registration, discovery, Wali consent, reporting, payments and staff workflows—not just the shell: https://www.w3.org/TR/wcag/

### 11.3 Engineering acceptance implications

1. Establish a per-feature AI inventory: intended purpose, affected people, autonomy, data categories, provider/model, output audience, human review, appeal and kill-switch owner.
2. Add privacy-by-default tests for profile visibility, sensitive fields, Wali access, verification evidence and staff search; test denied access across tenant and chapter boundaries.
3. Maintain explicit retention/deletion propagation across primary databases, object storage, search indexes, vector stores, caches, exports and backups, with lawful holds handled separately.
4. Treat screenshot blocking, identity verification, AI detection and automated moderation as claims requiring platform-specific validation and failure-mode disclosures.
5. Benchmark competitor capabilities using dated, territory-specific evidence; do not copy marketplace marketing numbers into AMMB market sizing without independent verification.
6. Run accessibility tests against complete workflows and real error/empty/loading states, including mobile and right-to-left layouts where supported.

This addendum is research and backlog refinement only. It does not certify implementation, legal compliance, market opportunity, or production readiness. Production remains NO-GO until the repository's technical and country-specific release gates are independently accepted.
