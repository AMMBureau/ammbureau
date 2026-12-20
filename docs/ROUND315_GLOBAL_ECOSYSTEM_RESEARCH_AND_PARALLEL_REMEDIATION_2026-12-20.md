# Round315 — Global Ecosystem Research, Live Implementation Audit and Parallel Remediation (20 December 2026)

## Executive status

> **Status refresh:** This report's initial snapshot is superseded for post-merge billing and PR triage by [Round316](./ROUND316_POSTMERGE_BILLING_AND_ECOSYSTEM_STATUS_2026-12-20.md). PR #259 is now merged and post-merge checks passed; duplicate documentation PRs #260–#262 were closed without merging.

This report is the current evidence snapshot after inspecting the live GitHub repository and recent CI runs. It supersedes earlier round snapshots where repository state differs.

- Repository: https://github.com/AMMBureau/ammbureau
- Default branch: `main`
- Initial research snapshot baseline: `a98ba625d29a229a7484467871f7d310a29ad12c` (main immediately after PR #257); subsequent merges and status corrections are recorded in Round316.
- PR #258 (versioned member-consent ledger) was reviewed against its head commit `c03119c41571233f32226baa76c7eade25df688c`; all three PR workflows passed, it was non-draft and GitHub reported mergeable. It was squash-merged successfully as `2474418d1e0ba619aebb70d4af616750d5ec4a67`.
- PR #259 (invoice/payment/refund reconciliation) was corrected in final head `223db18d745ddccf92377deeee9a3fb2e81586a0`; all three PR-head workflows passed, and it merged as `8274b0e7f6c215d58988ecbca69c4e5feb827341`. Post-merge frontend build/test run #50678800126 and recovery-governance run #50678800204 both passed. The helper remains a pure contract, not a payment provider or authenticated finance service. See [Round316](./ROUND316_POSTMERGE_BILLING_AND_ECOSYSTEM_STATUS_2026-12-20.md).
- PR #259 is merged. Duplicate/stale documentation PRs #260–#262 were closed without merging because the canonical Round315 research/status report superseded them and their branches were stale/conflicting. Five historical recovery/design drafts remain open: #149, #37, #43, #59 and #60. They retain documented provenance or byte-integrity holds and must not be merged as application source.
- PR #265 (member profile lifecycle) merged as `8f09c828f98bb111cce94577b12e8e59d84aca99`; PR #266 (tenant- and consent-aware discovery eligibility) merged as `b53037b366d689a0bc5d746ce369b6539892a47f`. Both PR-head frontend/navigation/recovery checks passed; post-merge frontend build/test and recovery-governance checks also passed on #266's main commit (runs #50679228248 and #50679228167).
- Canonical root-level application integration, authenticated server/runtime verification and production release remain incomplete. Production remains **NO-GO**.

## Latest parallel delivery — PRs #265–#266

After the initial research snapshot, two additional independent workstreams were merged:
- PR #265 — member profile lifecycle: draft editing, review, approval/change request, publication, visibility, pause/resume, safety hide and archive. Merge commit: `8f09c828f98bb111cce94577b12e8e59d84aca99`.
- PR #266 — discovery eligibility policy: tenant, consent, age eligibility/verification, country availability, block, safety-hold, chapter visibility and introduction gates. Merge commit: `b53037b366d689a0bc5d746ce369b6539892a47f`.

Both PR heads passed frontend build/test, navigation and recovery-governance checks. Post-merge frontend build/test and recovery-governance checks passed on both merge commits. These are policy/lifecycle contracts; they do not implement profile CRUD APIs, a database discovery query, ranking or authenticated authorization. Client-supplied flags must never replace server-derived eligibility facts.

## 1. Global product and competitor research

### Product landscape

Research reviewed on 20 December 2026 identifies several current product patterns:

1. **Muzz** — broad international Muslim marriage positioning; selfie verification, optional ID verification, privacy controls, Wali/chaperone participation, detailed filters and voice/video features. The company's current claims are marketing claims and should not be treated as independently audited outcome data.
   - https://muzzdating.com/
   - https://apps.apple.com/gb/app/muzz-where-muslims-marry/id969997496
   - https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp

2. **NikahForever** — marriage-first discovery, mobile/selfie/ID verification options, photo/contact privacy, screenshot restrictions, blocking/reporting, family-managed profiles and international discovery. Feature availability and company-reported membership/marriage figures should be independently validated before competitor benchmarking.
   - https://play.google.com/store/apps/details?id=com.nikahforever

3. **Zauj** — family-managed proposals, optional Wali participation, reviewed verification selfie and privacy-first positioning.
   - https://www.getzauj.com/

4. **Additional market watchlist** — Salams, Muslima, InshAllah, AlKhattaba, Mawada, SingleMuslim, Pure Matrimony, Nikkup and regional/community marriage bureaux. These vary between self-service apps, paid matchmaking and family/community-led services. Their features, operating countries, pricing and current status require a country-by-country validation pass before any claims are added to the product backlog.

5. **AMMB's existing named reference set** — Barakameet, MyNikahGuide, LoveHabibi, NikahNamah, Uganda Muslim Marriage Bureau, Noble Marriage (Uganda), and Nikah.com (Uganda). Preserve these as research targets; do not claim current feature parity or availability without a fresh primary-source review.

### Differentiation opportunity

AMMB should not simply clone swipe-based matching. Its product position should combine:
- marriage-intent-first member journeys;
- configurable Wali/family/mediator workflows with clear consent and revocation;
- a human-supported bureau and chapter model;
- accountable introductions with explicit state transitions;
- privacy-preserving verification and evidence lifecycle;
- tenant-isolated organisations and community operations;
- clear moderation, appeals, safety escalation and auditability;
- localised country, language, currency, timezone and legal-policy configuration;
- optional paid membership/entitlements without paywalling core safety controls;
- an assistant that supports users and staff but never autonomously makes high-impact identity, eligibility, moderation or marriage decisions.

### Product capabilities to benchmark

| Capability | Market signal | AMMB product implication |
|---|---|---|
| Selfie/ID verification | Used by leading apps | Manual review first; vendor adapter only after privacy/security review |
| Photo privacy | Blur, reveal controls, contact privacy | Field/media-level visibility and explicit sharing permissions |
| Wali/chaperone | Important differentiated workflow | Consent-based invitations, scoped access, expiry and revocation |
| Compatibility filters | Faith, lifestyle, language, education, goals | Explainable, member-controlled filters; avoid sensitive inference |
| Private communications | Text, voice and video | Secure messaging, participant consent, retention and reporting |
| Family-managed proposals | Supported by newer services | Delegated profile management with subject authority checks |
| Human matchmaker | Used by bureau-style providers | Chapter and matchmaker case management with strict confidentiality |
| Community/events | Increasing ecosystem adjacency | Chapter events, registration, waitlist and attendance workflows |
| Membership revenue | Common monetisation model | Provider-verified entitlement state; clear price/currency/renewal/refund handling |
| Safety operations | Trust differentiator | Reporting, blocking, moderation, appeal, evidence retention and transparent outcomes |

## 2. Legal, security, accessibility and AI research baseline

This is an engineering research baseline, not a legal opinion. Applicability depends on AMMB's legal entities, countries served, user location, service role, processing purposes, vendors and data flows. Obtain jurisdiction-specific legal review before launch.

### European Union / EEA

- GDPR requires purpose limitation, data minimisation, storage limitation, security, accountability and a valid legal basis. Marriage, family, religion/belief, biometric and other sensitive context may trigger special-category analysis depending on the exact data and processing.
- The EU Digital Services Act applies to covered intermediary services offered to EU recipients, with duties calibrated to service type and size. Assess AMMB's role and obligations rather than assuming every DSA duty applies identically.
- For EU launch readiness: map controller/processor roles, DPIA triggers, lawful bases, data-subject rights, retention, breach handling, processor contracts, international transfers and moderation/notice workflows.

Official references:
- GDPR text: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- European Commission DSA overview: https://digital-strategy.ec.europa.eu/en/policies/digital-services-act
- EUR-Lex DSA summary: https://eur-lex.europa.eu/EN/legal-content/summary/digital-services-act.html

### African jurisdiction examples

- **Kenya:** Data Protection Act 2019 and subsidiary regulations; ODPC states that covered controllers/processors must register, including certain non-established entities processing data about people in Kenya. Sensitive-data definitions include marital and family details and biometric data. Cross-border transfer safeguards and documentation must be assessed.
  - https://www.odpc.go.ke/faqs/
  - https://www.odpc.go.ke/data-protection-laws-kenya
  - https://www.odpc.go.ke/wp-content/uploads/2024/03/THE-DATA-PROTECTION-GENERAL-REGULATIONS-2021-1.pdf

- **Nigeria:** Nigeria Data Protection Act 2023 applies to covered processing and establishes fair/lawful/transparent processing, purpose limitation, minimisation, retention and security/accountability requirements.
  - https://cert.gov.ng/ngcert/resources/Nigeria_Data_Protection_Act_2023.pdf

- **Uganda:** Data Protection and Privacy Act 2019 (Cap. 97) regulates personal-data collection and processing and establishes the Personal Data Protection Office.
  - https://publications.ulrc.go.ug/laws-of-uganda/19/acts/218
  - https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31

- **South Africa:** POPIA requires responsible parties to apply reasonable technical and organisational safeguards, identify foreseeable risks, maintain safeguards and verify/update them.
  - https://inforegulator.org.za/popia/

These examples are not an exhaustive Africa compliance register. Before onboarding each country, add the current regulator, statute/amendments, registration requirements, lawful processing, sensitive-data rules, cross-border transfer mechanism, breach notice, retention and local representative obligations to the jurisdiction matrix.

### Security and accessibility

- Use OWASP ASVS 5.0.0 as the testable web/API security control baseline: https://asvs.owasp.org/
- Use WCAG 2.2 AA as the product accessibility target, including keyboard, focus, contrast, reflow, labels, error identification and accessible authentication: https://www.w3.org/TR/WCAG22/
- Threat model account takeover, enumeration, stalking, scraping, image abuse, impersonation, coercive family access, privilege escalation, tenant crossover, unsafe evidence access, webhook replay, notification leakage, AI prompt injection and administrative insider misuse.
- Require tenant-scoped authorization at every data access boundary; frontend route hiding is never authorization.
- Require secure defaults, step-up authentication for privileged actions, immutable audit evidence, bounded retries, idempotency, rate limits, secret rotation and tested backup/restore.

### Autonomous AI / agent safety

- Use NIST AI RMF (Govern, Map, Measure, Manage) and the Generative AI Profile as governance references: https://www.nist.gov/itl/ai-risk-management-framework
- Use OWASP AISVS 1.0 for testable AI security requirements: https://owasp.github.io/www-project-artificial-intelligence-security-verification-standard-aisvs-docs/
- Use least privilege, sandboxing, short-lived credentials, tool allowlists, explicit approval for external side effects, tenant-scoped context, prompt-injection defenses, output validation, traceable actions and immediate revocation. Canadian Centre for Cyber Security guidance provides a practical agentic-AI security reference: https://www.cyber.gc.ca/en/guidance/careful-adoption-agentic-ai
- Keep high-impact decisions (identity, eligibility, safety enforcement, legal determinations, sensitive inference and relationship outcomes) under accountable human review.

## 3. Live implementation evidence

### Recently merged work observed in main history

| PR | Workstream | What was merged | Boundary still outstanding |
|---|---|---|---|
| #239–#241 | Wali/family | Consent, expiry and scope contracts | Authenticated invitation/relationship verification and notifications |
| #240 | Notifications | Outbox lease, retry and dead-letter contract | Durable worker and provider delivery |
| #242 | Tenant lifecycle | Activation/suspension/offboarding/deletion gates | Provisioning, persistence, restore and erasure runtime |
| #244 | Support | Support-case transitions | Operational support inbox, staffing and SLA |
| #245 | Membership | Provider-verified entitlement transitions | Billing provider, webhook persistence and entitlements enforcement |
| #246 | Chapter events | Event/registration gates | Live scheduling, capacity and attendance persistence |
| #248 | Private messaging | Messaging domain contract | Authenticated realtime transport, encryption and media integration |
| #249 | Registration | Registration-closure hardening | Full auth runtime and provider email delivery |
| #251 | Verification | Reviewer workflow, evidence references, appeals and expiry | Encrypted evidence, identity vendor and reviewer operations |
| #253 | Autonomous agent | Tenant-scoped execution lifecycle | Runtime tool execution, sandbox, approvals, observability and live deployment |
| #254 | Chapters | Chapter membership lifecycle | Tenant/chapter API, roles and persisted workflows |
| #255 | Events | Waitlist and attendance lifecycle | Event service, reminders and provider integrations |
| #256 | Member media | Scanning and retention lifecycle | Live scanner/storage integration and operational deletion |
| #257 | Integrations | Verified provider webhook inbox lifecycle | Production secrets, provider adapters and durable processing |
| #258 | Privacy | Versioned consent ledger; merged in this checkpoint | Legal basis validation, persistence and downstream purpose enforcement |
| #259 | Billing | Invoice issue, verified payment capture, partial/full refunds, disputes, overdue and void transitions | Payment provider execution, finance API authorization, tax/accounting and durable settlement |
| #265 | Member profiles | Review, publication, visibility, pause/resume, safety hide and archive | Authenticated profile APIs, field-level validation, consent persistence and atomic audit |
| #266 | Discovery eligibility | Tenant, consent, age verification, country availability, block, safety hold, visibility and active-introduction gates | Trusted server-side facts, searchable query integration, ranking, pagination and runtime negative tests |

### Existing repository foundations

The latest Round290 audit and current implementation status record:
- an isolated 17-area React/Vite frontend preview;
- a 249-entry ISO alpha-2 country/territory dataset;
- 26 data models and selected tenant/privacy/query-safety helpers;
- focused contract and governance tests;
- 97 original requirements preserved and mapped to 26 workstreams.

These are real repository assets, but they are not proof of complete live user journeys. The frontend preview is not the complete recovered application integrated with a root-level runtime. The 97-row traceability register deliberately classifies all requirements as **UNVERIFIED — NOT ACCEPTED** until row-specific evidence exists.

### Open PRs and current triage

- **#259 billing invoice reconciliation:** test fixture corrected in commit `3a98c42353a4825531e30def37e8df6069da4121`; CI was queued after the correction. Recheck all workflows and mergeability before merge.
- **#149 Round221 CSRF recovery:** keep draft; repository artifact SHA mismatch against the replay-tested candidate remains unresolved.
- **#37 transactional audit outbox design:** documentation/design only; not application source.
- **#43 Round29 partial source:** two of eight files preserved; parent archive and six files missing.
- **#59 Round130 audit-intent candidate:** partial candidate only; not global audit integrity.
- **#60 Round131 audit-lineage evidence:** documentation/evidence only; unresolved lineage.
- The PR count after merging #258 is six open PRs.

## 4. Recovery, source integration and release blockers

1. **Round20 / Round23 / Iteration16 reconciliation:** 66 divergent shared paths and 49 Iteration16-only paths remain a controlled source-selection/reconciliation concern. Preserve source lineage; never overlay snapshots.
2. **Round68 archive:** the distinct 322-file tenant-lifecycle payload remains a recovery target; an old verification summary does not prove that payload exists.
3. **Round129–131 and Round161–163:** recover and hash exact source/patch payloads, then replay sequentially against exact parents before promotion.
4. **Root integrated application:** complete root-level package/build graph, server bootstrap, authenticated routes, workers, frontend-to-API wiring and deployment entrypoints remain missing or unverified.
5. **Build/runtime:** current PR frontend CI can build the isolated preview, but this is not a complete integrated application build. MongoDB/API/browser acceptance, provider delivery and production observability are not certified.
6. **Audit integrity:** critical mutations need transactionally coupled audit/outbox intent, idempotent delivery, dead-letter recovery and failure-injection tests. Partial historical audit-intent evidence does not close this.
7. **Privacy erasure:** connect consent, data-rights review, retention, legal holds, evidence object deletion, backups and auditable completion receipts.
8. **MAC/MAD:** implement authenticated, persistent deployment registry, secret vault, provider adapters, environment synchronization, release orchestration, demo lifecycle controls and recovery. Vercel, Namecheap, Bluehost and future providers must remain adapter-based; never store secrets in GitHub.
9. **Agent lifecycle:** complete authenticated task orchestration, tenant-isolated context, permission checks, approval gates, tool execution, retries, audit, monitoring, cancellation and revocation.
10. **Governance:** issue #1 remains open; main branch protection is reported disabled and the connected integration cannot configure repository rulesets. Administrator action is required before canonical source integration/release.
11. **Accessibility/localisation:** WCAG 2.2 AA and locale/currency/timezone/RTL coverage require actual component and journey acceptance.
12. **Operational readiness:** backup/restore, incident response, monitoring, rate limits, abuse operations, support staffing, privacy notices, DPIAs and vendor agreements remain release gates.

## 5. Parallel execution plan

Workstreams should proceed independently where dependencies permit, with explicit dependency contracts and no duplicate/conflicting edits.

### P0 — source integrity and release foundation
- Protect main (administrator action).
- Reconcile Round20/Round23/Iteration16 and recover missing patch payloads.
- Establish reproducible root package graph and lockfile without inventing dependency resolutions.
- Integrate authenticated server/API/worker architecture only from verified source.
- Complete audit/outbox and tenant-isolation runtime tests.

### P1 — core marriage journeys
- Authentication, account recovery, MFA/passkeys and consent.
- Member onboarding/profile/privacy.
- Discovery, preferences, saved searches and compatibility.
- Introductions, Wali/family, mediator and meeting scheduling.
- Verification, appeals and member safety.

### P1 — parallel ecosystem services
- Private messaging/chaperone, notifications and media.
- Chapters, events, attendance and community operations.
- Membership, billing, invoice/refund and entitlements.
- Support, moderation, appeals and audit.
- Autonomous agent runtime and admin tooling.

### P1/P2 — platform operations
- MAC/MAD, secret vault and provider adapters.
- Tenant provisioning, custom domains, dedicated regions and lifecycle.
- Analytics, quotas, usage, backup/restore and observability.
- Accessibility, localisation and jurisdiction packs.

### Acceptance gates for every workstream
- Exact source path and commit/PR provenance.
- Unit/contract tests plus negative authorization and tenant-boundary tests.
- Typecheck/build from committed lockfile.
- API integration and disposable MongoDB transaction/migration tests.
- Browser journey and accessibility checks.
- Security/privacy review and operational runbook.
- Explicit classification as candidate, integrated, runtime verified or accepted.

## 6. Next immediate actions

1. Recheck PR #259 workflows after the fixture correction; merge only if every required check succeeds.
2. Reconcile all six remaining open PRs against their stated source-lineage boundaries.
3. Continue the highest-value independent workstreams in parallel; do not block billing, consent, messaging, events or agent contracts on frontend recovery.
4. Recover exact archive payloads and complete source reconciliation before integrating historical application code.
5. Update this report and the 97-row traceability register with exact evidence as work lands.

**Release decision: NO-GO.** No production deployment, real member-data migration, provider payment execution, identity vendor processing or autonomous high-impact enforcement is approved by these contract-level merges.

## Research source register

- Muzz official product: https://muzzdating.com/
- Muzz App Store listing: https://apps.apple.com/gb/app/muzz-where-muslims-marry/id969997496
- NikahForever listing: https://play.google.com/store/apps/details?id=com.nikahforever
- Zauj product: https://www.getzauj.com/
- EU GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- EU DSA: https://digital-strategy.ec.europa.eu/en/policies/digital-services-act
- Kenya ODPC: https://www.odpc.go.ke/faqs/
- Nigeria Data Protection Act: https://cert.gov.ng/ngcert/resources/Nigeria_Data_Protection_Act_2023.pdf
- Uganda Data Protection and Privacy Act: https://publications.ulrc.go.ug/laws-of-uganda/19/acts/218
- South Africa POPIA: https://inforegulator.org.za/popia/
- OWASP ASVS 5.0: https://asvs.owasp.org/
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/
- NIST AI RMF: https://www.nist.gov/itl/ai-risk-management-framework
- OWASP AISVS 1.0: https://owasp.github.io/www-project-artificial-intelligence-security-verification-standard-aisvs-docs/
- Canadian Centre for Cyber Security agentic AI guidance: https://www.cyber.gc.ca/en/guidance/careful-adoption-agentic-ai
