# UMMB Source Learnings and AMMB Product Requirements

**Audit date:** 2 December 2026  
**Status:** Evidence-derived product recommendations; not a claim that these features are implemented.  
**Scope:** Original Uganda Muslim Marriage Bureau material, AMMB master requirements, research handoff, implementation backlog, privacy/security specifications and the Round 20 audit evidence available in the project Library.

## 1. Executive conclusion

AMMB should combine the human operating model of a trusted, Islam-centred marriage bureau with the reach, privacy controls and operational discipline of a multi-tenant digital platform. It should not be reduced to a swipe-based dating product, nor should every broad activity mentioned in an organisation's constitutional or historical material automatically become a software module.

The product journey is: **Discover → Verify → Involve family/Wali → Introduce → Meet → Prepare for Nikah → Continue support**.

The original UMMB material supplies operational and community context. AMMB's own master documentation supplies the product scope and technical direction. The implementation backlog and audit reports supply the current engineering constraints. These sources must remain distinguishable.

## 2. Source-derived operating lessons

### 2.1 Mission and service model

The UMMB "About" document describes marriage as important to Muslim life, a resource-based initiative intended to establish an authentic, firm and safe marriage foundation according to Islamic teachings, and a service offering face-to-face meetings with prospective spouses and families through conferences/events.

**AMMB product implications**
- Keep serious marriage intent and marriage outcomes central to product language and metrics.
- Support online discovery as one route into structured, supervised, consent-based offline introductions.
- Support family participation without assuming that every member wants identical family involvement.
- Include marriage preparation, education and appropriate community mediation.
- Do not claim that a platform or verification badge can guarantee a person's character, compatibility or safety.

### 2.2 Event-led introductions

The UMMB FAQ describes an event process with invitations to registered participants, limited group sizes, a multi-hour event, staff/other participants present, optional support person attendance, mutual-match identification and subsequent personal meetings.

**AMMB requirements to derive**
- Chapter-scoped event creation, eligibility, registration, capacity, waitlist and cancellation.
- Private attendee identifiers and privacy-minimised event rosters.
- Support-person registration with participant consent and clear access limits.
- Attendance, incident and staff assignment records.
- Private mutual-interest capture; no automatic contact-detail disclosure.
- Post-event introduction request, mutual consent and follow-up scheduling.
- Capacity changes and concurrent registration must be safe under real database concurrency.
- Event policy, fees and cancellation terms must be tenant- and event-configurable, not copied as fixed historical rules.

### 2.3 Privacy and contact disclosure

The FAQ describes limiting disclosure of participant details and using public/supervised meeting environments. This is a useful privacy-by-default principle.

**AMMB requirements**
- Contact details are private by default.
- Profile fields and media use server-enforced authorization, not merely hidden UI.
- Interest or match status does not automatically reveal telephone number, email, address or private family information.
- Contact sharing requires an explicit, recorded, purpose-specific permission flow.
- Consent withdrawal must stop future access where applicable, invalidate previously issued access links and trigger the documented retention/deletion policy.
- Staff access to sensitive profile, identity, family, counselling and moderation data must be role-limited, reasoned where appropriate and audited.
- Do not expose attendee lists, registrations, organizer identifiers or sensitive metadata through public event APIs.

### 2.4 Verification and safety

The UMMB FAQ says it did not conduct background checks and disclaims responsibility for harm. AMMB must not reproduce this as its safety posture.

**AMMB requirements**
- Publish exact verification levels and the evidence checked for each level.
- Distinguish email/phone confirmation, identity-document review, community reference and any optional provider check.
- Display verification status, scope, expiry and limitations; never imply a guarantee.
- Provide report, block, moderation case, evidence handling, appeal and incident escalation workflows.
- Provide event safety procedures, trained staff responsibilities, incident documentation and escalation.
- Preserve fair process, confidentiality, anti-retaliation and appropriate evidence retention.
- Do not promise that checks eliminate fraud, deception or harm.

### 2.5 Membership, event fees and refunds

The FAQ describes membership categories/fees, event fees, payment methods and a historical cancellation window. These are historical operational details, not approved AMMB commercial terms.

**AMMB requirements**
- Separate tenant/platform subscription, member membership, event ticket, counselling/service fee and donation records.
- Make fees, currency, taxes, refund/cancellation conditions and payment recipient explicit before checkout.
- Support receipts, provider references, reconciliation, refunds, disputes and auditable financial adjustments.
- Configure pricing and policy by tenant, country, service and event.
- Obtain local legal/accounting review before enabling payments or charitable collections.
- Never treat a historical fee or cancellation period as a universal default.

### 2.6 Education, counselling and community support

The original UMMB material refers to pre-marriage guidance, counselling, marriage events, conferences, community education and broader community development.

**AMMB requirements**
- Marriage preparation academy: educational content, workshops, readiness resources and attendance records.
- Counsellor directory and appointments with credential checks and strict confidential-record access.
- Nikah and Mahr preparation resources, jurisdiction-aware checklists and clear disclaimers.
- Community matchmaker/mediator assignment and scoped workflows.
- Relevant charitable/community support only where the organisation elects to operate it, with separate governance, consent, accounting and safeguarding.

The FAQ also lists broad organisational activities outside matrimonial services. Those should not automatically expand the AMMB product backlog. Keep the core platform focused on marriage and directly relevant community support.

## 3. AMMB confirmed product scope from its master documentation

The master documentation identifies these core domains:
1. Matchmaking and discovery.
2. Wali and family mediation.
3. Marriage services (Nikah, Mahr, counselling, readiness and verification).
4. Regional chapters.
5. Events and seminars.
6. MAC — Master Admin Console (operational configuration/control).
7. MAD — Master Admin Dashboard (analytics and operational overview).
8. Identity, security, privacy and consent.
9. Monetization and subscriptions, if enabled.
10. Community administration.

The proposed role set is Master Admin, Admin, Chapter Admin, Candidate/Member, Wali/Guardian, Community Matchmaker, Counselor and Event Organizer. Access must be server-enforced, least-privilege, tenant/chapter scoped and relationship/assignment scoped.

MongoDB and Vite are user-confirmed technical requirements in the master document. React/TypeScript, Express/Mongoose and other stack entries are documented proposals unless separately confirmed. Do not silently convert proposals into fixed requirements.

## 4. Multi-tenant and regional lessons

AMMB targets Uganda/East Africa, Nigeria/Senegal/West Africa, South Africa/Southern Africa, North Africa and the global diaspora. Country, region, language, currency, time zone and jurisdictional procedures must be configurable rather than hard-coded.

Required tenant controls:
- Tenant identity derived from trusted server context, not trusted client input alone.
- Tenant scope on reads, writes, aggregates, unique indexes and background work.
- Negative tests proving tenant A cannot read, enumerate, mutate or infer tenant B's records.
- Chapter-level restrictions layered inside tenant boundaries.
- Explicit tenant lifecycle: provisioning, activation, suspension, export, retention, offboarding, deletion and restore.
- Tenant-aware storage, media, caches, notifications, queues, billing, backups, exports and observability.
- Data-region metadata must not be represented as data residency; residency requires actual routing and storage enforcement.
- Cross-tenant identity linking must be an explicit privacy/security design, not an accidental shared-email lookup.

## 5. Privacy, consent and safeguarding rules

The Privacy Consent Ledger snapshot records purpose-specific consent for photo sharing, marketing communications and product analytics, with grant/withdrawal, policy version, timestamp, source and audit history. The same document says marketing and analytics integrations were inactive at that snapshot; preference records alone do not mean those services are active.

Adopt these rules:
- Separate necessary service processing from optional marketing/analytics consent.
- Default optional marketing and analytics to off.
- Record the policy version and decision history.
- Do not collect analytics or send marketing merely because a preference UI exists.
- Provide clear privacy notices, access/correction/export/deletion routes and retention rules.
- Minimise identity documents, family references, religious information and counselling records.
- Apply stricter access and retention to identity evidence and counselling records.
- Build age controls and adult-only matchmaking. The historical FAQ's youth membership categories must never be interpreted as permission to expose minors to marriage discovery or matchmaking. The AMMB master requirements specify 18+ validation.

## 6. Technical and operational lessons from the AMMB evidence

### Implemented in source, but not equivalent to production verification
The project status/backlog and security handoff describe source foundations including tenant context/isolation guards, account verification and recovery flows, password/session hardening, Wali invitation/revocation/review gates, introduction transitions, block/report foundations, events/registration, chapter scope, consent records, notification preferences/outbox, entitlements, moderation cases/evidence and data-rights/export foundations.

Every such claim must be reconciled against the exact canonical source revision before being represented as current.

### Explicitly open or incomplete in the source documents
- Runtime database and tenant-isolation verification.
- Full dependency install, lockfile reproducibility, complete typecheck/build and Vitest execution.
- Browser end-to-end, accessibility and UAT.
- Privileged MFA/passkeys and step-up enforcement coverage.
- Full RBAC/permission and chapter-scoped negative-path tests.
- Distributed rate limiting and abuse controls.
- CSP/CSRF/XSS/threat-model and penetration testing.
- Private media storage, malware scanning/quarantine, reveal authorization and revocation.
- Complete Wali identity/relationship verification and supervised communications.
- Full moderation, appeals, independent review, escalation and incident operations.
- Data-erasure executor, retention schedules and backup/object-store propagation.
- Tenant transactional provisioning, migration rehearsal, offboarding/export/deletion and actual region routing.
- Billing, payment integrations, reconciliation and refunds.
- Notification provider delivery and production monitoring.
- Backup/restore rehearsal, observability, incident response, legal/privacy review and production sign-off.

### Round 20 specific reliability lesson
The Round 20 report records compensation fixes for partial failures during moderation evidence upload and report/case creation. It reports 244 offline tests passing, but explicitly says compensation is best-effort rather than transactional or crash-recoverable; reconciliation, durable manifests, live database tests and fail-closed audit review remain open. The same report records a blocked production build due to missing `vite/client` type definitions, dependency preflight 0/15, and production NO-GO.

Do not interpret 244 offline tests as a successful build, live API, MongoDB integration, browser test or production approval.

## 7. Recommended product additions / roadmap mapping

These are requirements to map into existing modules, not automatically new standalone modules:

| Requirement | Map to existing domain | Priority | Acceptance evidence |
|---|---|---:|---|
| Event matchmaking journey | Events + Introductions | P1 | Event-to-mutual-interest-to-consented-introduction integration test |
| Supervised/family introduction scheduling | Wali + Introductions + Appointments | P1 | Consent, participant access, timezone, cancel/revoke tests |
| Marriage preparation academy | Services Hub | P1 | Versioned content, workshops, completion and accessibility checks |
| Community matchmaker network | Roles + Chapters + Moderation/Introductions | P1 | Assignment scope, confidential notes and audit tests |
| Verification transparency centre | Verification + Member Privacy | P0 | Exact scope, expiry, appeal and no-guarantee wording |
| Event safety operations | Events + Moderation | P0 | Staff assignments, incident workflow, evidence and escalation |
| Policy/legal centre | MAC + Tenant Settings | P0 | Versioned policy, jurisdiction mapping, acceptance history |
| Event payment/refund governance | Events + Billing | P1 | Idempotent webhooks, receipts, reconciliation and refund tests |
| Community support/charity | Optional Community Services | P2 | Separate governance, ledger, restricted access and local review |
| Post-marriage support | Services Hub | P2 | Opt-in programmes, confidential referrals and retention controls |

Priority key: P0 = release/security/legal prerequisite; P1 = core product capability; P2 = later expansion. Priorities are recommendations and must be reconciled with the existing backlog to avoid duplicates.

## 8. Required corrections to documentation governance

1. Maintain one canonical master requirements document and one canonical implementation status.
2. Maintain a single backlog with unique requirement IDs, owner, priority, status, dependencies, acceptance criteria and evidence links.
3. Maintain a document index with version/date/source type and supersession links.
4. Mark each statement as confirmed requirement, source-derived fact, proposal, implemented-in-source, tested, runtime-verified or production-approved.
5. Retire contradictory historical snapshots from the "current" position without deleting their audit value.
6. Keep DOCX/Markdown/CSV versions synchronised where all formats are maintained.
7. Reconcile module counts from the canonical backlog; never invent a total from an arbitrary subset.
8. Every release change updates implementation status, backlog, roadmap, API/security/deployment docs and index.
9. No release status can be upgraded without reproducible evidence.
10. Treat archive ZIPs as snapshots. Compare contents/hashes and identify the latest canonical source before merging; never merge all successive ZIPs together.

## 9. Release gate — current evidence position

**Production status: NO-GO in the latest located Round 20 evidence.**

The Round 20 evidence records:
- Offline suite: 244 passed, 0 failed, 0 skipped.
- Production build: blocked by missing `vite/client` types.
- Dependency preflight: 0/15.
- Runtime database/API/browser checks: not completed.
- Moderation compensation: best-effort, not transactional or crash-recoverable.
- Durable evidence reconciliation and audit fail-closed review: open.

These are dated source records, not a fresh execution on 2 December 2026. Re-run on the canonical GitHub source before treating them as current live results.

## 10. Source register

Primary documents inspected or located in the project Library:
- About Uganda Muslim Marriage Bureau-UMMB.docx.
- 6 Uganda Muslim Marriage Bureau Frequently Asked Questions FAQs.pdf.
- Uganda Muslim Marriage Bureau Ummbureau Terms And Conditions.docx.
- UMMB Uganda Muslim Marriage Bureau Wise Sayings.docx.
- AMMB_Project_Master_Documentation.docx/.md.
- IMPLEMENTATION_BACKLOG.docx/.md.
- IMPLEMENTATION_STATUS.docx/.md.
- AUTONOMOUS_INVESTIGATION_IMPLEMENTATION_HANDOFF.docx/.md.
- AUTHENTICATION_SECURITY_IMPLEMENTATION.docx/.md.
- AUTHORIZATION_PERMISSIONS_IMPLEMENTATION.docx.
- PLATFORM_LIFECYCLE_AUTHORIZATION.docx.
- PRIVACY_CONSENT_LEDGER.docx.
- TENANT_CONFIGURATION_ENTITLEMENTS.docx.
- ENTITLEMENT_ENFORCEMENT.docx.
- NOTIFICATION_PREFERENCES.docx and NOTIFICATION_DISPATCHER.docx.
- DEMO_DATA_AND_AUTONOMOUS_TESTING.docx.
- OFFLINE_VERIFICATION_REPORT.docx and duplicate snapshot.
- AMMBureau_round17_audit_report.md and AMMBureau_round20_audit_report.md.
- Iteration 5–20 build/preflight/test/focused logs and associated recovery/remediation ZIP snapshots.

The Library also contains multiple overlapping ZIP snapshots. Their full internal file manifests and pairwise diffs must be completed before declaring every archived file audited or selecting a canonical code package. This document is a consolidated findings and requirements record, not a claim that every byte of every archive has been inspected.

## 11. Immediate continuation sequence

1. Import the latest canonical source into GitHub and verify its complete tree and commit.
2. Identify the latest source snapshot by manifest, checksums and round chronology; compare all later archives, do not assume Iteration 16 is newer than Round 20.
3. Reconcile docs and source; publish canonical master, status, backlog, roadmap and index.
4. Restore reproducible dependencies and lockfile; run complete build/typecheck/test.
5. Run MongoDB staging, tenant isolation, moderation/evidence, privacy/erasure and browser tests.
6. Close P0 security/privacy/reliability gates.
7. Complete P1 marriage/event/family/service journeys.
8. Complete operational hardening, legal review, accessibility, UAT, restore and incident exercises.
9. Recalculate module totals from the canonical backlog and publish counts by status with a date and evidence source.
10. Production approval only after all release criteria have passed.

---
This document records lessons and requirements. It does not authorise automatic collection of sensitive information, unconditional disclosure to family/Wali, or the launch of any unverified safety or payment capability.
