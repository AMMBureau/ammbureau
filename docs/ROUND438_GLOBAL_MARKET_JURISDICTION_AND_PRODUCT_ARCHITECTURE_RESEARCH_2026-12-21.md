# Round438 — global market, jurisdiction and product architecture research addendum

Date: 21 December 2026
Repository: https://github.com/AMMBureau/ammbureau

## 1. Purpose and evidence rules

This addendum translates primary-source legal, standards and vendor-product research into engineering requirements for AMMB. It supplements Rounds 333, 353, 356, 376, 387 and 435. It is not legal advice, a DPIA, a security assessment or a compliance attestation.

Evidence must remain distinct:
- Primary law, regulator and standards sources are authoritative starting points, subject to amendments and applicability.
- Competitor feature statements are vendor-described, not independently verified.
- AMMB requirements below are design/test recommendations, not claims of existing implementation.

## 2. Global Muslim marriage product benchmark

| Product | Publicly described capabilities | AMMB implications |
|---|---|---|
| Muzz | App-store descriptions advertise selfie and optional ID verification, photo privacy, chaperone/Wali participation, filters, voice/video and screenshot protection. | Distinguish verification levels; implement granular Wali consent, private-by-default media, revocable access and abuse response. Screenshot blocking is not a substitute for access control. |
| Pure Matrimony | Vendor describes manual profile approval, private image reveal, Wali-aware conversations and moderated purpose-led communication. | Member must control exactly what is shared with a Wali, when and for how long; log disclosure and revocation. |
| Nikah.com | FAQ describes profile preferences, search, daily matches, interest/response flows, shortlist and block/hide. | Compete on explainable eligibility, saved searches, privacy-aware filters and accountable introduction state transitions. |
| Salams | Global Muslim relationship/marriage-market benchmark; current feature scope should be checked against vendor materials before decisions. | Keep AMMB's marriage-bureau purpose and governance distinct from a broad social feed. |
| LoveHabibi, SingleMuslim, Muslima, InshAllah, Mawada, AlKhattaba, Zauj and regional bureaus | Relevant competitor/watchlist; geographic reach, features, moderation quality and current operations need further verification. | Quarterly evidence-led review; never infer market share or safety outcomes from marketing copy. |

### Product strategy

AMMB should compete on trusted, community-aware marriage processes rather than profile volume or swipe mechanics:
1. member-controlled privacy and clearly labelled trust signals;
2. consensual, granular and revocable Wali/family participation;
3. structured introductions, acceptance/decline, meeting preparation and follow-up;
4. transparent reporting, blocking, moderation, appeals and evidence handling;
5. accountable regional bureaus/chapters with tenant isolation;
6. accessible, localized, low-bandwidth mobile-first journeys;
7. AI assistance as a governed support layer, never as an autonomous marriage decision-maker.

Vendor sources:
- Muzz: https://apps.apple.com/us/app/muzz-where-muslims-marry/id969997496
- Pure Matrimony: https://purematrimony.com/about-us
- Pure Matrimony Wali/privacy: https://purematrimony.zendesk.com/hc/en-gb/articles/45370214276625-How-Do-We-Keep-It-Pure
- Nikah.com: https://muslim.nikah.com/supports/faqHelp

## 3. Jurisdiction and privacy engineering baseline

Applicability depends on establishment, users, processing, service targeting, processors and data flows—not a single global privacy checkbox.

| Jurisdiction | Primary-source baseline | Engineering implications |
|---|---|---|
| Uganda | Data Protection and Privacy Act 2019; Regulations 2021; PDPO guidance. Regulation 30 addresses processing/storage abroad, adequacy or consent and onward transfers. | Verify PDPO registration/renewal for actual controller/processor roles; maintain processing inventory, purposes, consent, retention, rights, processor register, breach response and destination-specific transfer assessments. |
| Kenya | Data Protection Act 2019, General Regulations 2021 and ODPC cross-border guidance. | Keep transfer-impact records, recipient/country inventory, contractual safeguards, onward-transfer approval and rights workflows; verify current registration/DPO duties. |
| Nigeria | Nigeria Data Protection Act 2023; NDPC GAID. Sections 41–43 address transfers; section 44 covers registration for controllers/processors of major importance. | Assess major-importance thresholds; document transfer basis, adequacy/safeguards and records; maintain breach records and regulator engagement where required. |
| Ghana | Data Protection Act 2012 (Act 843); Data Protection Commission registration guidance. | Determine controller/processor registration and renewal requirements before launch; retain registration evidence, processing purposes and processor contracts. |
| South Africa | POPIA 2013 and Information Regulator guidance. | Assess section 72 cross-border transfer conditions, responsible-party/operator contracts, special personal information, information officer and registration requirements before serving users. |
| UK | UK GDPR, Data Protection Act 2018 and ICO guidance. | Assess territorial scope, lawful bases, special-category data, transparency, DPIA, processor contracts and international transfer mechanisms. |
| EU/EEA | GDPR, especially Articles 5, 6, 9, 12–22, 25, 28, 30, 32–35 and 44 onward. | Apply purpose limitation, minimization, lawful-condition controls for religion/special-category data, rights/erasure, privacy by design, DPIA where high risk, processor governance and Chapter V transfer controls. |

### Uganda marriage and Wali governance

The Uganda Marriage and Divorce of Mohammedans Act (Cap. 147) recognizes marriages and divorces conducted according to Muslim rites/customs and provides for registration through appointed registrars. AMMB must not represent a profile, introduction, Wali approval, platform verification or online workflow as a legally registered marriage.

Requirements:
- distinguish member profile/marriage-intent status from legally registered marital status;
- do not make AMMB staff or an AI agent a religious/legal authority;
- keep Wali identity, relationship, scope, member consent, disclosure history, expiry and revocation separate;
- show members exactly what a Wali can see and allow revocation, subject to documented lawful retention/safety exceptions;
- refer legal and registration questions to authorized registrars or counsel.

Primary sources:
- Uganda Act 2019: https://ict.go.ug/site/documents/Data-Protection-and-Privacy-Act-2019.pdf
- Uganda Regulations 2021, Regulation 30: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf
- PDPO registration guidance: https://pdpo.go.ug/media/2022/01/20102021105143-Registration_Classification_and_Guidance_Notes.pdf
- Uganda Marriage and Divorce of Mohammedans Act: https://ulii.org/en/akn/ug/act/ord/1906/7/eng%402023-12-31
- Uganda Law Reform Commission: https://publications.ulrc.go.ug/laws-of-uganda/29/acts/267
- Kenya ODPC rights: https://odpc.go.ke/rights-of-a-data-subject/index.html
- Kenya ODPC cross-border guidance portal: https://odpc.go.ke/
- Nigeria NDPA 2023: https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf
- Ghana DPC registration: https://dpc.gov.gh/about/registration/
- EU GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/

Legal gate: country launch requires a maintained legal register, qualified local review, controller/processor role mapping, data-flow map, transfer assessment, required regulator registrations and approved privacy notices/consents. This research is not a legal opinion or compliance certification.

## 4. Security, identity, accessibility and AI assurance

| Baseline | Reference | AMMB application |
|---|---|---|
| Application security | OWASP ASVS 5.0.0 | Convert controls into version-pinned, traceable tests for web/API/session/access control/input validation/cryptography/uploads/logging/configuration. Record control IDs and evidence. |
| Digital identity | NIST SP 800-63-4 (final July 2025) | Use risk-based identity proofing and authentication assurance; distinguish email/phone, selfie/liveness, identity-document review and staff approval. Minimize identity evidence. |
| Accessibility | W3C WCAG 2.2 | Target AA across complete journeys, not only navigation. Test keyboard, focus, names, errors, contrast, reflow, touch targets, authentication and dynamic updates. |
| AI risk | NIST AI Risk Management Framework | Document governance, context, measurement, monitoring and incident response. This is voluntary guidance, not certification. |
| Payments | PCI DSS where card data is in scope | Prefer hosted/tokenized payment flows; confirm scope with provider/acquirer and qualified assessor. |

References:
- OWASP ASVS: https://asvs.owasp.org/
- NIST SP 800-63-4: https://csrc.nist.gov/pubs/sp/800/63/4/final
- WCAG 2.2: https://www.w3.org/WAI/standards-guidelines/wcag/
- NIST AI RMF: https://www.nist.gov/itl/ai-risk-management-framework

## 5. Architecture implications

### Member product
- Complete authenticated React application, not a navigation-only preview.
- Typed API boundaries, server-authoritative authorization and explicit loading/empty/error/offline states.
- Separate identity verification, member facts, religious/family preferences and public discovery projections.
- Server-side discovery enforcement for eligibility, consent, blocks, visibility, tenant, moderation and safety.
- Private media: short-lived authorized access, private object storage, scanning, access logging, retention and deletion propagation.

### Autonomous agent
- Separate governed subsystem from member-to-member messaging.
- Every action bound to server-derived user, tenant, role, consent and purpose.
- Typed tool schemas, allowlists, scoped credentials, sandboxing, approvals, idempotency, bounded retries, budget reservations, cancellation, leases/fencing, audit and kill switch.
- Retrieved documents, profiles, uploads, web pages and tool output are untrusted data, never policy or executable instructions.
- Memory/RAG require consent, provenance, tenant/user partitioning, correction/deletion propagation and retention.
- Agent must not decide marriage eligibility, religious validity, identity authenticity or moderation sanctions without accountable human review.

### MAC/MAD and deployment
- MAC owns deployment registry, environment configuration, provider adapters, secret references, environment synchronization, release/rollback and demo-data lifecycle.
- Never store provider secrets in source, ordinary docs, frontend bundles or logs. Store references/metadata; resolve values only in trusted server-side execution.
- Provider-neutral interfaces and test doubles should work before credentials are connected; independently test Vercel, Namecheap, Bluehost and additional adapters.
- MAD exposes deployment/tenant health, queues, costs, audit integrity, safety queues, data-rights SLAs and release state without leaking secrets or unauthorized member data.

### Reliability
- Reproducible full-stack install/build from authentic manifests and lockfiles.
- Disposable MongoDB, queue and object-storage integration tests.
- Two-tenant adversarial isolation, backup/restore drills, failure injection, outbox replay/idempotency, observability, incident runbooks and rollback rehearsals.
- Protected main, required CI, review and artifact provenance before application-source integration.

## 6. Parallel delivery and acceptance

| Track | Deliverable | Minimum evidence |
|---|---|---|
| Frontend recovery | Round20/Round23/Iteration16 reconciliation and full routes | Per-file provenance, semantic ledger, clean build, browser E2E |
| Identity/security | Auth, recovery, MFA/passkeys, RBAC, sessions, abuse limits | Authenticated API, negative authorization, MFA recovery/revocation |
| Member lifecycle | Profile, privacy, export, correction, consent, deletion | Persistence, rights SLA, independent review, deletion propagation, audit |
| Discovery | Search, saved searches, eligibility, privacy-aware ranking | Two-user/tenant tests, block/consent/visibility/fairness |
| Introductions/Wali | Requests, accept/decline, Wali review, meeting workflow | Consent/revocation races, role authorization, audit, browser journeys |
| Trust/safety | Verification, reports, blocks, moderation, evidence, appeals | Protected evidence, role separation, retention, appeal and incident drills |
| Messaging/media | Private conversations and secure media | Access control, scanning, abuse, delivery/retry, deletion/retention |
| Agent | Durable runtime, providers, tools, memory/RAG, handoff | Live authenticated lifecycle, permission/approval denials, budgets, prompt-injection and deletion tests |
| MAC/MAD | Tenant operations, demo lifecycle, deployment control plane | Provider-independent tests, adapter integration, secret isolation, rollback, cleanup |
| Audit/events | Fail-closed audit and transactional outbox | Transaction coupling, failure injection, replay and idempotency |
| Chapters/community | Staff, events, services and bureaus | Tenant workflows, staff RBAC, abuse reports, event lifecycle |
| Accessibility/localization | Language, RTL, time zone, currency, inclusive UX | WCAG 2.2 AA journey evidence and localization QA |
| Operations | CI/CD, monitoring, backup, restore, incidents | Clean build, staged deploy, restore drill, alert tests, rollback |

Track every deliverable separately: **source implemented → automated tests passed → runtime verified → production approved**.

## 7. Immediate P0/P1 order

1. Protect main and require review/CI; latest live audit found branch protection disabled.
2. Complete exact source archive reconciliation; do not overwrite 66 divergent paths or promote incomplete patch candidates.
3. Restore reproducible full-stack dependencies and clean build.
4. Continue independent agent, MAC/MAD, privacy, audit/outbox, Telegram, Wali, safety and frontend tracks in parallel on isolated branches.
5. Map all 97 requirements and 26 workstreams to code, tests, runtime evidence and release gates.
6. Run authenticated disposable integration and browser acceptance.
7. Keep production NO-GO until security, privacy, reliability, operational and legal gates are evidenced.

## 8. Implementation boundary

This research is not implementation. The merged Round437 audit remains the repository baseline:
- frontend CI verified for the isolated preview workspace only;
- selected models, policy contracts and focused tests exist;
- complete recovered frontend/backend integration is not established;
- agent is not proven as a live authenticated autonomous service;
- MAC/MAD is not a complete connected deployment control plane;
- main branch protection is disabled;
- production remains NO-GO.

## 9. Refresh cadence

- Monthly: competitor capabilities, pricing/terms, regional market and abuse patterns.
- Quarterly: jurisdictional law/regulator guidance, subprocessors, transfer destinations and retention.
- Every release: standards versions, threat model, privacy review, accessibility, dependency provenance and security evidence.
- On incident or major provider/model change: immediate transfer, privacy, AI and vendor-risk reassessment.
