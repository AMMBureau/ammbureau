# Round316 — whole ecosystem research and implementation checkpoint

**Date:** 20 December 2026  
**Main baseline:** `8274b0e7f6c215d58988ecbca69c4e5feb827341`  
**Release decision:** **NO-GO**. Passing frontend/domain-contract CI does not establish a complete authenticated production service.

## 1. Whole ecosystem global research

AMMB is a multi-tenant Muslim marriage and community services ecosystem. The product and operating model spans public discovery, member onboarding and identity, marriage profiles, matching/discovery, introductions, Wali/family participation, verification, private messaging/media, safety/moderation, chapters/events, membership/billing, support, tenant administration, MAC/MAD, audit/compliance, analytics, autonomous agents and platform reliability.

### Market and marriage-service research
Study marriage-first products and family-assisted proposal patterns, including [Muzz](https://muzz.com/) and [Zauj](https://www.getzauj.com/). AMMB should provide member-controlled profiles and visibility, clear preferences, transparent discovery, consent-based introductions, optional/scoped Wali involvement, meeting coordination and understandable verification disclosures. Competitor descriptions are references, not independent validation of vendor claims.

### Safety and verification
Use [ODDA industry standards](https://theodda.org/for-industry/standards-and-guidance-2/) as a dating-industry baseline. Separate identity/document/age checks from criminal screening and never represent a verification result as a guarantee of safe behaviour. Design reporting, blocking, evidence custody, trained human review, escalation, enforcement, appeals, member education and incident response as complete workflows.

### Privacy and jurisdiction
AMMB may process sensitive information, including religious beliefs and potentially biometric identification data. Assess [GDPR Article 9](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng), lawful-basis requirements, minimisation, purpose limitation, access, retention and data-subject rights. Assess [DSA applicability](https://digital-strategy.ec.europa.eu/en/policies/digital-services-act) according to actual service role and thresholds. African launch markets require separate country analysis; [DLA Piper's country data protection portal](https://www.dlapiperdataprotection.com/) is a starting index, not local legal advice. Consent software records declared purpose/basis and evidence; it must not make legal determinations for the controller.

### Security and multi-tenancy
Use [OWASP ASVS 5.0](https://owasp.org/www-project-application-security-verification-standard/) and the [OWASP multi-tenant security guidance](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html). Tenant context must come from trusted authenticated identity and be enforced across APIs, database queries, files, caches, queues, exports, analytics and background workers. Apply least privilege, session security, CSRF/CSP, rate limits, secure evidence custody, secrets management and audit reconciliation.

### Accessibility and global readiness
Target [WCAG 2.2](https://www.w3.org/TR/WCAG22/). Complete localisation, Arabic RTL, keyboard/screen-reader access, time zones, phone/date/number formats, translated safety/legal notices and country-specific launch controls. A country catalogue does not mean service is enabled in every country.

### AI governance
Use [NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework) and its [Generative AI Profile](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence). Agent execution requires authenticated tenant identity, allowlisted tools, bounded risk/budget, idempotency, verified independent approvals for sensitive actions, durable audit, human override, kill switch and incident recovery.

## 2. What is implemented in canonical main

### Recent merged lifecycle work

| PR | Module | Implemented contract |
|---|---|---|
| #244 | Support | Tenant-scoped triage, assignment, escalation, resolution, closure and reopening |
| #245 | Membership | Trial/payment/pause/cancel/expiry entitlement transitions |
| #246 | Chapter events | Event publishing and capacity-gated registration intent |
| #248 | Private messaging | Consent-gated conversation/message lifecycle |
| #249 | Event hardening | Registration closure enforced |
| #251 | Verification | Reviewer assignment, information requests, evidence references, decisions and independent appeals |
| #253 | Autonomous agent | Tenant-scoped execution run lifecycle, approval/policy/kill-switch/budget gates and worker leases |
| #254 | Chapter membership | Invitation, member consent, decline, suspension, reinstatement and departure |
| #255 | Event attendance | Confirmed/waitlisted registration, cancellation, promotion, check-in and no-show |
| #256 | Member media | Consent-gated upload request, quarantine-first scanning and retention/legal-hold gates |
| #257 | Provider integrations | Verified provider webhook inbox, tenant binding, idempotency, worker leases, retries and dead-letter lifecycle |
| #258 | Member consent | Versioned grant, withdrawal, expiry and supersession with declared purpose/basis and evidence references |
| #259 | Billing | Invoice issue, verified payment capture, partial/full refunds, disputes, overdue and void lifecycle |

PRs #247, #250 and #252 added canonical delivery/status documentation. PR #259 merged at `8274b0e7f6c215d58988ecbca69c4e5feb827341` after correcting the internal invoice command/test-state mismatch; the corrected frontend build, navigation and recovery-governance checks passed.

### Other canonical foundations
- Frontend React/Vite preview workspace, shared navigation and 249 ISO alpha-2 country/territory records.
- Introduction and meeting lifecycle contracts.
- Wali/family scoped consent.
- Data-rights review and erasure safeguards.
- Safety-case lifecycle and independent-review separation.
- Notification outbox lease/retry/dead-letter lifecycle.
- Tenant activation, suspension, reinstatement and offboarding gates.
- MAC provider-neutral deployment planning and agent policy evaluator.
- Selected tenant/privacy/query-safety helpers and data models.

### Implementation boundary
These are source modules and tests, not fully operational services. A lifecycle helper does not create an authenticated API, persistent transaction, worker, provider integration, secure media store or production workflow. The frontend remains a preview, not a complete authenticated member application.

## 3. Remaining ecosystem inventory

| Domain | Remaining work |
|---|---|
| Public site and global availability | Production pages, CMS, country launch configuration and complete localisation |
| Authentication/identity | Integrated API, sessions, MFA/passkeys, account recovery and browser acceptance |
| Profiles/privacy | Authenticated CRUD, visibility enforcement, consent enforcement, export and erasure execution |
| Discovery | Server-side eligible-member search, persisted filters, saved searches, pagination and privacy-safe ranking |
| Introductions/Wali | Durable APIs, authority verification, expiry workers, notifications and atomic audit |
| Verification | Secure upload, provider checks, reviewer queues, evidence retention and live independent appeals |
| Messaging/media | Encrypted storage, signed access, real malware/content scanning, durable delivery and retention execution |
| Safety/moderation | Operational queues, evidence custody, staff authorization, SLAs, enforcement and appeals |
| Notifications | Durable workers, transactional enqueue, delivery receipts, provider adapters and retries |
| Billing | Real payment provider, webhook signature verification, tax/journal, refunds and entitlement middleware |
| Chapters/events | Atomic capacity, real registrations, waitlists, check-in, attendance, fees and chapter operations |
| Support | Authenticated ticket queues, private attachments, SLA timers and member support communications |
| Tenant management | Live provisioning, migrations, runtime isolation tests, backup/export/purge and regional routing |
| MAC | Actual vault, Vercel/Namecheap/Bluehost adapters, environment sync, release orchestration, rollback and backups |
| MAD | Complete authenticated membership, staff, tenant, chapter and moderation administration |
| Audit/compliance | Atomic audit/outbox transactions, tamper evidence, reconciliation, legal holds and retention |
| Analytics | Tenant-safe event pipeline, privacy controls and operational dashboards |
| Autonomous agent | Authenticated tool runtime, verified approvals, atomic budgets, sandboxing, monitoring and human override |
| Reliability | Integrated root build, API bootstrap, MongoDB, browser E2E, observability, restore and disaster recovery |

## 4. CI and production posture

Recent PR-head and post-merge frontend build/test, navigation and recovery-governance checks passed for the merged lifecycle modules. This verifies the isolated frontend workspace and regression contracts only.

Still blocked:
- Round20/Iteration16 full-source semantic reconciliation and integration.
- Exact Round68, Round129–131, Round161–163 and Round72–76 payload recovery; Round221 provenance mismatch.
- Authentic root package manifest, lockfile, TypeScript project and complete server bootstrap/API graph.
- Live MongoDB/API, authenticated browser E2E and cross-tenant runtime acceptance.
- Complete erasure executor, transactional audit/outbox and durable notification workers.
- Real MAC secret vault/provider deployment, MAD operational workflows and authenticated autonomous-agent runtime.
- Backup/restore, rollback, observability and incident response acceptance.
- GitHub `main` branch protection and required checks; repository administrator action is required.

The historical 97-row requirement register must be reconciled against current module evidence before its counts are reused. No requirement is production-certified merely because a preview or pure helper test passes.

**Production remains NO-GO.** Keep secrets and personal data out of GitHub. Require provenance-verified source, reproducible integrated builds, authenticated staging, security/privacy acceptance and backup/restore evidence before release.
