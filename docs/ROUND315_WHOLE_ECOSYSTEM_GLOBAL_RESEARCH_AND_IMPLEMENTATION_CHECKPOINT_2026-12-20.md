# Round315 — whole ecosystem global research and implementation checkpoint

**Date:** 20 December 2026  
**Canonical baseline:** `main` at `2474418d1e0ba619aebb70d4af616750d5ec4a67`  
**Release decision:** **NO-GO** — successful frontend/domain-contract CI is not production runtime acceptance.

## 1. Executive summary

AMMB is a multi-tenant Muslim marriage and community services platform. The target ecosystem includes public discovery and onboarding, member identity and profiles, family/Wali-assisted introductions, trust and safety, private communications, verification, chapters/events, membership and billing, support, platform administration, deployment operations, analytics, compliance and a policy-bounded autonomous agent.

The canonical repository now contains an expanding set of independently tested frontend preview and domain-lifecycle contracts. Recent merged additions cover member support, membership entitlement, chapter events, private messaging, verification appeals, tenant-scoped agent execution, chapter membership, event attendance/waitlists, media scanning/retention, provider webhook inbox and member consent. These are implementation foundations, not proof of complete authenticated services.

## 2. Global product and ecosystem research

### 2.1 Marriage and member journey
Research comparable marriage-first platforms and family-assisted proposal patterns. AMMB's journey must cover:
- Public service discovery and country/region availability.
- Age and contact eligibility, registration, identity proofing, MFA and recovery.
- Marriage profile creation, controlled visibility, preferences and privacy.
- Discovery, saved searches, introductions, consent, Wali participation and meeting coordination.
- Member messaging and media under mutual consent and safety controls.
- Verification, reporting, blocking, moderation, appeals and support.
- Data access, export, correction, erasure, retention and legal-hold workflows.

Useful product references include [Muzz](https://muzz.com/) and [Zauj](https://www.getzauj.com/). Their public product descriptions are competitive references, not independent evidence that their claims or outcomes have been audited.

### 2.2 Trust, safety and verification
Use [ODDA industry standards](https://theodda.org/for-industry/standards-and-guidance-2/) as a dating-industry baseline. Verification disclosures must be precise: identity/document checks are not equivalent to criminal-record screening and cannot guarantee a person's conduct. Build reporting, blocking, evidence custody, trained human review, appeals, escalation, member education and safety incident response as end-to-end workflows.

### 2.3 Privacy, data protection and jurisdiction
The platform may process highly sensitive information, including religious beliefs and potentially biometric identification data. Assess [GDPR Article 9](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng), lawful-basis requirements, data minimisation, purpose limitation, access controls, retention and data-subject rights. Assess [Digital Services Act](https://digital-strategy.ec.europa.eu/en/policies/digital-services-act) applicability based on the actual service and thresholds. African launch markets require separate legal analysis; use the [DLA Piper country data-protection portal](https://www.dlapiperdataprotection.com/) as a starting research index, not as a substitute for local counsel.

Consent records must retain purpose, notice/policy version, declared lawful basis, evidence references, withdrawal and downstream enforcement. The software must not decide legal basis on behalf of a controller.

### 2.4 Security and multi-tenancy
Use [OWASP ASVS 5.0](https://owasp.org/www-project-application-security-verification-standard/) as a security verification baseline and [OWASP multi-tenant guidance](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html) for tenant isolation. Derive tenant context from trusted authenticated identities. Enforce it across API routes, database reads/writes, files, caches, queues, exports, analytics and background workers. Use least privilege, secure session management, CSRF/CSP, rate limits, secure evidence custody, secrets management and audit reconciliation.

### 2.5 Accessibility and global readiness
Target [WCAG 2.2](https://www.w3.org/TR/WCAG22/). Complete localisation, Arabic RTL, keyboard/screen-reader access, language and locale selection, time zones, phone/date/number formats, translated safety/legal notices and country-specific launch configuration. Country catalogue coverage does not mean every country is open for service.

### 2.6 AI and autonomous operations
Use [NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework) and its [Generative AI Profile](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence). Agent operation must require authenticated tenant identity, allowlisted tools, bounded risk and budget, idempotency, signed/verified approvals for sensitive actions, durable audit, human override, kill switch and incident recovery. The policy evaluator is not an autonomous live agent by itself.

## 3. Whole ecosystem module inventory

| Ecosystem domain | Canonical implementation evidence | Remaining integration/acceptance |
|---|---|---|
| Public website and global discovery | Frontend preview, navigation and 249 ISO alpha-2 country/territory records | Public production pages, country launch rules, CMS, live search and locale coverage |
| Authentication and identity | Account/token/model foundations and verification lifecycle contracts | Complete API/session/MFA/passkey, recovery, identity provider and browser acceptance |
| Member profiles and privacy | Member models, discovery privacy helpers, data-rights and consent lifecycle contracts | Authenticated profile APIs, consent enforcement, export/erasure executors and retention |
| Match discovery | Preference and filter preview foundations | Server-side eligible-member query, persisted searches, pagination, ranking and privacy controls |
| Introductions and Wali | Introduction and scoped Wali consent lifecycle contracts | Durable APIs, relationship/authority verification, expiry workers, notifications and audit transaction |
| Verification | Verification review, decision and appeal lifecycle contracts | Secure upload, provider checks, reviewer queues, evidence retention and independent appeal runtime |
| Private messaging | Conversation/message lifecycle contract | Encrypted content/media storage, delivery workers, block/rate/moderation checks and browser E2E |
| Media safety | Media scanning and retention lifecycle contract | Real malware/content scanning, quarantine, storage provider, access control, deletion and incident response |
| Trust and moderation | Safety-case lifecycle and independent-review separation | Operational queues, evidence custody, staff authorization, escalation, SLA, appeals and audit reconciliation |
| Notifications | Outbox lease/retry/dead-letter lifecycle | Durable worker, transactional enqueue, provider adapters, delivery receipts and retry operations |
| Membership and billing | Subscription entitlement and invoice/refund lifecycle contracts; verified webhook inbox | Provider signatures, event inbox transactions, tax, journal, charge/refund execution and entitlement middleware |
| Chapters and events | Chapter membership, event publication, registration, waitlist/attendance contracts | Atomic capacity, role assignments, real check-in, attendance, cancellations, fees and chapter administration |
| Member support | Tenant-scoped support case lifecycle | Authenticated ticket queues, private attachments, SLA timers, support messaging and reporting |
| Tenant management | Provisioning/suspension/offboarding contracts and query-safety helpers | Live provisioning, tenant migration, isolation runtime tests, backup/export/purge and regional routing |
| MAC | Provider-neutral deployment planning and secret-reference foundations | Actual vault, Vercel/Namecheap/Bluehost adapters, environment sync, releases, rollback and backups |
| MAD | Administration/navigation foundations | Complete authenticated dashboards, staff workflows, tenant/member/chapter operations |
| Audit and compliance | Audit models, audit references and recovery integrity CI | Atomic audit/outbox transactions, tamper evidence, reconciliation and retention/legal-hold enforcement |
| Analytics | Architecture and reporting requirements | Event pipeline, tenant-safe aggregation, privacy controls, operational dashboards |
| Autonomous agent | Policy evaluation and tenant-scoped execution lifecycle contracts | Live authenticated agent, signed approvals, durable execution, tool adapters, monitoring and human override |
| Platform reliability | GitHub CI for frontend and recovery/privacy contracts | Integrated root build, API runtime, MongoDB, browser E2E, observability, backup/restore and disaster recovery |

## 4. Recent merged implementation work

| PR | Module | Scope |
|---|---|---|
| #244 | Support | Tenant-scoped case triage, assignment, escalation, resolution, closure and reopening |
| #245 | Membership | Trial/payment/pause/cancel/expiry entitlement transitions |
| #246 | Chapter events | Event publishing and capacity-gated registration intent |
| #247 | Documentation | Round306 workstream delivery record |
| #248 | Messaging | Private conversation and message lifecycle contract |
| #249 | Event hardening | Enforces event registration closure |
| #250 | Documentation | Round307–308 delivery/hardening record |
| #251 | Verification | Review, decision and appeal lifecycle |
| #252 | Documentation | Round309 verification delivery record |
| #253 | Agent | Tenant-scoped execution lifecycle |
| #254 | Chapters | Chapter membership lifecycle |
| #255 | Events | Waitlist and attendance lifecycle |
| #256 | Media | Member media scanning and retention lifecycle |
| #257 | Integrations | Verified provider webhook inbox lifecycle |
| #258 | Privacy | Versioned member consent ledger |

PR #259 (invoice payment/refund reconciliation) is under remediation after its first test run found a test/command-state mismatch. It must not be considered implemented in canonical main until corrected checks pass and it is merged.

## 5. CI and release status

Recent merged PRs #248, #249, #251 and #253–#258 passed their relevant PR-head frontend build/test, navigation and recovery-governance checks. Main post-merge frontend and recovery checks were green through the latest observed main run. This verifies the isolated frontend workspace and regression contracts only.

The following remain release blockers:
- The complete recovered Round20/Iteration16 application has not been reconciled and integrated.
- Root application package manifest, root lockfile and complete server bootstrap/API graph remain absent.
- Frontend preview is not a complete authenticated member application.
- No live MongoDB/API/browser E2E acceptance has been established.
- Tenant isolation, sessions/MFA, CSRF/CSP, privacy erasure, evidence custody, billing, notifications, MAC/MAD and autonomous agent require runtime verification.
- Backup/restore, rollback, monitoring, incident response and provider deployments are not operationally accepted.
- GitHub `main` remains unprotected; branch protection/rulesets require repository administrator action.

The historical 97-row requirement register is not a certification metric for the newer lifecycle PRs. The register must be reconciled to current module evidence before its classification counts are reused. No requirement is production-certified merely because a helper or preview test exists.

## 6. Remaining work — continue in parallel

1. **Source recovery/integration:** reconcile Round20/Iteration16 per path; resolve Round221 provenance mismatch; recover exact Round68, Round129–131, Round161–163 and Round72–76 payloads; restore authentic root manifests/build.
2. **Authenticated member journey:** registration, verification, sessions, profiles, consent, discovery, introductions and Wali.
3. **Trust/safety and communications:** messaging/media providers, moderation, support, evidence, notifications and incident response.
4. **Organization and commerce:** chapters, events, attendance, membership, invoice/payment/refund, subscriptions and tenant lifecycle.
5. **Platform operations:** MAC/MAD, secret vault, deployment providers, audit/compliance, analytics, backup/restore and observability.
6. **Autonomous agent:** authenticated tools, verified approvals, execution ledger, budget reservation, monitoring and kill switch.
7. **Global readiness:** accessibility, localisation/RTL, country launch controls and jurisdiction-specific legal review.
8. **Release acceptance:** integrated build, disposable MongoDB/API, tenant-isolation adversarial tests, browser E2E, security review, privacy/erasure, backup/restore and rollback.

## 7. Production decision

**NO-GO.** No production deployment or claim of full operation is authorised by these contract tests. Keep secrets and personal data out of GitHub. Promote only provenance-verified source with reproducible builds, passing integration/security tests and authenticated staging evidence.
