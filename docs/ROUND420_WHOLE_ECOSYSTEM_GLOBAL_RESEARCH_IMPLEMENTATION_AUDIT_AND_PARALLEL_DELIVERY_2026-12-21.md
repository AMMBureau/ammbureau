# Round420 — whole-ecosystem global research, live implementation audit and parallel delivery checkpoint

**Date:** 21 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Base:** `main` at `c717568228325037d8426538aaad738b4a21572c`  
**Release decision:** **NO-GO**  
**Evidence rule:** distinguish repository code/contracts, CI, candidate archives, authenticated runtime, provider operations and production acceptance. A passing unit/contract test is not a live feature.

## 1. Executive summary

A fresh live GitHub audit found 592 tracked files, an existing frontend package manifest at `frontend/package.json`, no root application package manifest in the inspected canonical source history, 14 open non-PR issues, and five open draft PRs. The default branch points to `c717568228325037d8426538aaad738b4a21572c`. GitHub reports `main` as **unprotected** with required status checks disabled.

PR #419 is merged. It prevents a privacy officer from reviewing, approving, denying, processing, retrying or failing a data-rights request when the officer is also the data subject, within the frontend/domain contract. PR-head CI passed (frontend build/tests and three recovery/tenant jobs). Backend route/service/worker enforcement and live runtime acceptance remain open under #420.

The latest NIST/OWASP recheck identified a material AISVS source discrepancy: the OWASP project documentation page still says AISVS 1.0 is stable and 1.01 is in development, while the OWASP/AISVS GitHub release/repository identifies 1.01 as stable and 1.02 as active development. Pin release tag and artifact checksum for each formal assessment; preserve the discrepancy in audit records rather than silently choosing a version.

The 97 individually named requirements remain **UNVERIFIED — NOT ACCEPTED**. The current repository is an active engineering/recovery workspace with selected front-end and server contracts, not an integrated, authenticated, production-ready ecosystem.

## 2. Whole ecosystem scope — global product map

AMMB is a multi-tenant, marriage-first bureau and community operations ecosystem. The complete product scope spans:

1. **Public presence and onboarding:** public pages, bureau/chapter discovery, eligibility/age controls, registration, email verification, login/logout, password reset, MFA/passkeys, account recovery and appeals.
2. **Member identity and profile:** profile creation/editing, preferences, marriage intent, photos/media, privacy controls, consent, notification preferences, data export, correction, deletion and account lifecycle.
3. **Discovery and matching:** country/region, age and preference filters, saved searches, pagination, visibility/eligibility gates, explainability, mutual interest, abuse-resistant rate limits and fairness review.
4. **Marriage introductions:** request, accept/decline, withdrawal, Wali review, meeting coordination, outcome and follow-up records.
5. **Wali and family:** invitation, member consent, scoped delegation, identity checks, expiry/revocation, review boundaries and auditable decisions.
6. **Verification and trust:** email/phone/profile/identity verification, evidence custody, manual review, risk escalation, appeals, reviewer independence and retention.
7. **Safety and moderation:** report, block, case triage, assignment, escalation, evidence, enforcement, legal hold, appeals, deletion request and erasure workflow.
8. **Communications:** private messaging, media access, in-app/email/SMS/push notifications, delivery receipts, abuse controls, transactional outbox and provider failover.
9. **Bureau, chapter and community operations:** tenant/staff/role administration, chapter services, events, attendance, membership, support, subscriptions, billing, invoices, refunds and reporting.
10. **MAC/MAD:** configuration and secret references, tenant/feature settings, demo-data lifecycle, provider catalogue, deployment registry, environment sync, release approvals, rollback, backup/restore and executive analytics.
11. **Autonomous agent ecosystem:** shared web/admin/Telegram agent; authenticated actor and tenant context; approved tools; risk tiers; human approval; bounded budgets; durable run state; idempotency; worker leases/fencing; cancellation; retries; audit/outbox; observability; kill switch and recovery.
12. **Platform foundation:** API bootstrap, routes/services, database/migrations, authorization, tenant isolation, workers/scheduler, audit, observability, security monitoring, backup, disaster recovery and release engineering.
13. **Global operations:** country and jurisdiction catalogues, language/localization, Arabic RTL, currency/time zone, local payment/communications providers, country-level policies and launch approval.

## 3. Global product and competitor research

### International Muslim marriage and community products

Research set to monitor: **Muzz, Salams, Pure Matrimony, NikahForever, Nikah.com, SingleMuslim, Muslima, InshAllah, Mawada, AlKhattaba and Zauj**. Regional and Africa-facing comparison set retained from prior research: **Barakameet, MyNikahGuide, LoveHabibi, Uganda Muslim Marriage Bureau, Noble Marriage (Uganda) and NikahNamah**.

The current Muzz Google Play/App Store listings advertise marriage-focused discovery filters, selfie/ID verification, privacy controls, screenshot protection, Wali/chaperone participation and community/social experiences. These are vendor-published product claims, not independently audited effectiveness, market share or safety outcomes. Revalidate product availability, features, pricing and terms in each target country before relying on them.

**AMMB product differentiation:** a transparent bureau-led marriage journey rather than engagement-maximizing swipe mechanics: accountable human matchmakers; member-controlled visibility and consent; scoped Wali/family delegation; verified and appealable identity workflows; explicit introduction states; safeguarding and moderation; mosque/chapter/community services; tenant-level governance; and disclosed, human-supervised AI assistance.

### Benchmark dimensions

For every competitor and target market, compare:
- marriage-first positioning and eligibility;
- verification methods, evidence and appeals;
- Wali/chaperone/family workflow;
- profile privacy, photo/media access and screenshot controls;
- matching filters, explainability and fairness;
- messaging, voice/video and abuse controls;
- reporting, blocking, moderation and support;
- chapter/community/event features;
- subscriptions, refunds and payment options;
- localization, country coverage and accessibility;
- privacy notices, retention, deletion and cross-border transfers.

Do not turn vendor marketing copy, review counts or claimed marriage totals into independently verified outcomes.

## 4. Standards, identity and AI assurance

### OWASP ASVS
OWASP ASVS **5.0.0** is the stable application-security baseline (published 30 May 2025). Pin the release artifact and map applicable requirements to code, tests and evidence. Alignment is not certification.
- https://asvs.owasp.org/
- https://github.com/OWASP/ASVS

### OWASP AISVS — version discrepancy
Current upstream surfaces disagree:
- OWASP project documentation page describes **1.0** as latest stable and **1.01** as development: https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs
- OWASP/AISVS GitHub repository and release materials identify **1.01** as latest stable and **1.02** as active development: https://github.com/OWASP/AISVS and https://github.com/OWASP/AISVS/releases

For reproducibility, use the exact version/tag and SHA-256 of the downloaded artifact, record the upstream discrepancy, and recheck before each assessment. AISVS is a verification catalogue, not a certification.

### NIST identity and AI risk
- **NIST SP 800-63-4** (final, July 2025) is a reference for identity proofing, authentication and federation; apply risk-based assurance and authenticator lifecycle controls. It is not Uganda law.
  - https://csrc.nist.gov/pubs/sp/800/63/4/final
  - https://pages.nist.gov/800-63-4/
- NIST published the **initial public draft of SI RMF 2.0 on 9 December 2026**, with public comments requested by **8 February 2027**. It is a draft voluntary framework, not a final replacement standard. Retain the existing AI RMF baseline while tracking the draft and its eventual disposition.
  - https://www.nist.gov/news-events/news/2026/12/nist-drafts-updated-super-intelligence-risk-management-framework-seeks
  - https://www.nist.gov/itl/si-risk-management-framework

### Accessibility and payments
- Target **WCAG 2.2 AA** for member, Wali, staff and administrative journeys: https://www.w3.org/TR/WCAG22/
- Determine PCI DSS scope before handling payment-card data: https://www.pcisecuritystandards.org/

## 5. Regional legal and launch research

This is an engineering launch checklist, not legal advice or a compliance attestation. Country-specific counsel and regulator confirmation are mandatory before launch.

| Market | Primary baseline | AMMB launch diligence |
|---|---|---|
| Uganda | Data Protection and Privacy Act 2019; Regulations 2021; PDPO | Determine controller/processor/collector roles, registration, annual reporting, DPO/accountability, DPIA, sensitive data, rights requests, breach response and transfers |
| Kenya | Data Protection Act 2019; ODPC; registration regulations | Registration applicability, local data-subject scope, controller/processor contracts, DPIA and transfer mechanisms |
| Nigeria | Nigeria Data Protection Act 2023; NDPC | Lawful basis, controller/processor duties, registration where applicable, DPIA and cross-border transfer instrument/adequacy |
| Ghana | Data Protection Act 2012 (Act 843); Data Protection Commission | Registration, accountability, rights, security and transfer obligations |
| South Africa | POPIA; Information Regulator | Responsible-party/operator duties, special personal information, prior authorization where applicable, breach notice and transfers |
| UK | UK GDPR; Data Protection Act 2018; ICO | Territorial scope, lawful basis, special-category conditions, DPIA, international transfers and age/eligibility controls |
| EU/EEA | GDPR; national supervisory authorities | Article 9 special-category conditions, DPIA, rights, transfers, processor contracts and country-specific supervision |

Primary/regulator references:
- Uganda PDPO: https://pdpo.go.ug/knowledge-center
- Uganda Act: https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31
- Kenya ODPC: https://odpc.go.ke/
- Nigeria NDPC: https://ndpc.gov.ng/
- Ghana DPC: https://dataprotection.org.gh/
- South Africa Information Regulator: https://inforegulator.org.za/
- UK ICO: https://ico.org.uk/
- EU GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj

**Uganda filing follow-up:** the PDPO public notice lists 23 November 2026 for annual compliance reports, while older material has described a different reporting window. Confirm current obligation, registration status, filing status and any late-filing remediation directly with PDPO and Ugandan counsel. This audit does not establish that AMMB is registered or has filed.

## 6. Live repository and implementation inventory

### Repository state observed
- Default branch: `main`.
- Observed head: `c717568228325037d8426538aaad738b4a21572c`.
- Recursive tree: 592 tracked files.
- `frontend/package.json` exists and defines React 19, Vite 6, TypeScript 5.7 and Node's built-in test runner.
- No root package manifest was present in the earlier canonical-source audit; do not assume a complete root build has been restored.
- GitHub reports `main` unprotected and required status checks disabled. This is a repository-governance risk; protect main and require CI/reviews before canonical application integration.
- Fourteen open non-PR issues were observed (listed below); five open PRs remain drafts.

### Implemented and merged — accurately bounded
- React/Vite frontend preview workspace and numerous UI/domain contract modules.
- Selected authentication/session/MFA lifecycle contracts, including session-version revocation, step-up freshness and recovery-code flows. Live TOTP/passkey cryptography, KMS and authenticated server integration are not established.
- Member profile, discovery privacy/eligibility, saved-search and related preference contracts.
- Introduction, Wali/family and verification lifecycle contracts.
- Safety/report/blocking, moderation and data-rights lifecycle contracts.
- Tenant context, query/update inspection and selected fail-closed tenant-scope guards.
- MAC provider-neutral deployment/configuration validation contracts and demo-data lifecycle controls.
- MAD/analytics and chapter/community service-directory domain foundations.
- Agent lifecycle/policy contracts: approvals, expiry, idempotency binding, kill-switch checks, worker leases/renewal, cancellation handshake and authority-field validation.
- CI workflows for frontend build/tests, tenant/privacy contracts, recovery-document invariants and selected archive integrity checks.
- PR #419 privacy self-review safeguard and regression tests.

**Important:** these are code/contract foundations. They do not establish complete screens, API routes, persistent database services, durable workers, live provider connections, end-to-end journeys or production operation.

### Partial / preview / candidate only
- Authentication, member profile, discovery, introductions, Wali, verification, safety and moderation workspaces remain partial or preview-level.
- Private messaging and media delivery are not established as production services.
- Full MAC/MAD control plane, provider adapters, secret vault, environment synchronization, release orchestration and multi-provider deployment are not operationally accepted.
- The multi-dimensional agent is not a fully authenticated, durable, distributed live service; no end-to-end live web/admin/Telegram lifecycle is accepted.
- Historical Round20/Iteration16/round23 candidate source has been verified in archives, but semantic reconciliation and safe integration remain incomplete.
- Round68 exact 322-file archive hash remains unlocated; similarly named 133-entry archive is not a substitute.
- Full application bootstrap, route/service graph, durable worker graph, root dependency installation and production runtime remain incomplete/unverified.

### Requirement acceptance
The canonical 97-row traceability register preserves the original requirement wording and 26 workstreams. Its current acceptance status is **97/97 UNVERIFIED — NOT ACCEPTED** because complete per-requirement source, tests, runtime evidence and release controls have not been assembled. Historical backlog labels are not acceptance.

## 7. Current open backlog and parallel execution lanes

Open issue inventory observed:
- **#1** protect main before canonical source integration.
- **#3** MAC demo-data enable/disable and hide controls.
- **#4** complete demo-batch cleanup and fail-closed audit.
- **#6** reproducible dependency installation and production build.
- **#30** preserve/replay exact Round72–76 candidate patches.
- **#32** fail-closed security audit or transactional outbox.
- **#47** map all 97 requirements to source paths, hashes and acceptance evidence.
- **#54** restore Iteration16 concurrency/security controls in the Round20-derived candidate.
- **#90** operationalise multi-dimensional autonomous AI chat agent.
- **#91** recover, reconcile and operationalise complete frontend.
- **#103** integrate Telegram with the shared autonomous agent.
- **#110** implement provider-independent MAC deployment control plane.
- **#160** recover and SHA-256 verify historical source payloads.
- **#420** backend parity for independent data-rights review.

Five open draft PRs observed:
- #149 Round221 Express CSRF middleware tests.
- #60 Round131 audit-integrity source-lineage reconciliation.
- #59 Round130 durable audit-intent candidate.
- #43 partial Round29 source evidence.
- #37 audit-integrity transactional outbox candidate design.

These remain drafts/evidence holds; do not merge merely because a branch exists. Inspect provenance, exact changed files, test results, security semantics and dependency ordering first.

### Parallel delivery plan
**P0 — source/build foundation**
1. #91 + #54: pairwise Round20/Iteration16/Round23 and later security patch reconciliation; resolve each divergent path explicitly. No blind archive overlay.
2. #160 + #30: recover exact historical payload bytes, hashes and patch parents; retain evidence-only drafts until exact lineage and replay pass.
3. #6: restore authentic manifests and lockfile from verified source; clean install, TypeScript, build, unit/contract tests and E2E. Never fabricate lockfiles.
4. #47: crosswalk all 97 requirements and 26 workstreams to exact source hashes, tests, runtime evidence, owners and release gates.
5. #1: protect main and require reviews/status checks before source integration.

**P1 — parallel domain and platform lanes**
6. #90: durable authenticated agent service, trusted actor/tenant context, policy/tool registry, approval binding, transactional audit/outbox, worker scheduling/fencing, cancellation, retries, observability and kill switch.
7. #103: Telegram adapter only after shared agent identity, tenant scope, tool permissions, approval and audit contracts are enforced; Telegram must not become a privileged bypass.
8. #110: provider-neutral MAC registry, secret-vault references, adapters for Vercel/Namecheap/Bluehost and others, dry-run, approval, environment sync, deployment, health verification, rollback and audit.
9. #32: transactional audit/outbox and fail-closed semantics for security-sensitive operations.
10. #3/#4: independent demo generation/visibility/removal controls, full-batch ownership proof, idempotent cleanup, legal holds and durable audit.
11. #420: backend data-rights reviewer independence after authentic route/service recovery.
12. Continue frontend module delivery independently only where it does not assume unreconciled API contracts.

**Parallelization rule:** work on independent tests, UI contracts, source recovery, traceability, governance and research simultaneously; serialize changes that touch the same source files or depend on unreconciled contracts. Integrate through isolated branches and exact-head CI.

## 8. Release gates — no waiver

Production remains **NO-GO** until all are evidenced:
- protected main, review policy and required checks;
- authentic frontend/backend source reconciled and integrated;
- reproducible clean install and full production build;
- authenticated API and browser E2E;
- tenant isolation negative tests against a disposable real database;
- durable audit/outbox and privacy lifecycle, including backend independent review;
- complete agent lifecycle with real workers, approval, cancellation, recovery and kill switch;
- MAC secret vault/provider adapters, controlled deployment and rollback;
- demo-data cleanup, backup/restore and disaster recovery;
- accessibility, localization, security assessment and jurisdiction launch approval;
- all 97 requirements accepted with row-level evidence.

No production secrets, credentials, member records or provider changes were made by this audit.

## 9. Sources and prior repository evidence

Current primary references:
- OWASP ASVS 5.0.0: https://asvs.owasp.org/
- OWASP AISVS project documentation: https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs
- OWASP AISVS repository/releases: https://github.com/OWASP/AISVS/releases
- NIST SP 800-63-4: https://csrc.nist.gov/pubs/sp/800/63/4/final
- NIST SI RMF 2.0 draft notice: https://www.nist.gov/news-events/news/2026/12/nist-drafts-updated-super-intelligence-risk-management-framework-seeks
- Muzz Google Play listing (vendor claims): https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
- Muzz App Store listing (vendor claims): https://apps.apple.com/us/app/muzz-where-muslims-marry/id969997496
- WCAG 2.2: https://www.w3.org/TR/WCAG22/

Repository evidence:
- [97-requirement traceability register](./AMMB_97_REQUIREMENT_TRACEABILITY_REGISTER.md)
- [Round419 research and privacy safeguard](./ROUND419_GLOBAL_RESEARCH_AND_PRIVACY_REVIEW_INDEPENDENCE_2026-12-21.md)
- [Round418 source and whole-ecosystem audit](./ROUND418_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_AND_PARALLEL_REMEDIATION_2026-12-21.md)
- [Round371 archive recovery and pairwise reconciliation](./ROUND371_VERIFIED_ARCHIVE_RECOVERY_AND_PAIRWISE_RECONCILIATION_2026-12-21.md)
- [MAC/MAD governance architecture](./MAC_MAD_AND_ENVIRONMENT_GOVERNANCE.md)

---
**Round420 outcome:** research and live repository inventory refreshed; no false production claims; open backlog and parallel lanes consolidated. This report itself does not integrate the recovered application or satisfy a production release gate.
