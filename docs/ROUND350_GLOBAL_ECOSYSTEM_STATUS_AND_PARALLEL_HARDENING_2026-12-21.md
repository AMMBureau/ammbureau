# Round350 — global ecosystem research, implementation status and parallel remediation

**Date:** 21 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Audited main commit:** `2f45f558c02883cf943bd62e432deeebeceb3016`  
**Release decision:** **PRODUCTION NO-GO**  
**Scope:** Refresh the global ecosystem research/implementation boundary, record the latest agent and MAC security merges, and revalidate the historical source-payload search.

## 1. Executive summary

AMMB is a multi-tenant, marriage-first bureau operating system with member-controlled privacy, scoped Wali/family permissions, accountable human review, safe communications, community operations, commercial services and governed autonomous intelligence.

The repository contains a React/Vite/TypeScript frontend preview workspace, selected server-side tenant/privacy/model foundations, and a growing set of source-level lifecycle contracts with automated tests. It does not yet contain a complete integrated authenticated application, full server bootstrap/API runtime, durable autonomous-agent worker system, or production-ready MAC deployment control plane.

This report deliberately distinguishes:
- **Source implemented:** code/contracts exist in canonical GitHub.
- **Automated tests passed:** specified CI checks passed on an exact commit.
- **Runtime verified:** authenticated API/database/queue/provider workflows executed together.
- **Production accepted:** all release, privacy, security, reliability, legal and operational gates passed.

No preview UI, contract test or dry-run is counted as live service acceptance.

## 2. Global ecosystem research

### 2.1 Fifteen capability domains

1. Identity, registration, verification, MFA, sessions and recovery.
2. Member profile, preferences, consent, privacy and data rights.
3. Search, discovery, eligibility, matching, explainability and saved searches.
4. Introductions, requests, acceptance/decline and meeting coordination.
5. Wali/family invitations, delegated review, scopes, expiry and revocation.
6. Private messaging, voice/video, media, notifications and abuse controls.
7. Trust, safety, blocking, reporting, moderation, appeals and evidence.
8. Bureau staff, matchmakers, counselors, support and complaints.
9. Tenant, chapter, mosque/community directory and event management.
10. Membership, entitlements, invoices, payments, refunds and ledger reconciliation.
11. MAC/MAD configuration, secret references, provider adapters, environment sync, deployment registry, releases and rollback.
12. Autonomous agent, tool registry, memory/RAG, policy, approvals, sandbox, budgets, human handoff and observability.
13. Data platform, migrations, audit/outbox, backups, restore, retention and erasure.
14. Globalization, localization, accessibility, legal controls and country rollout.
15. Platform engineering, CI/CD, supply-chain security, monitoring and incident response.

### 2.2 Global product benchmark

The research baseline includes:
- Muzz and Salams for Muslim marriage/social discovery, verification, privacy and communication patterns.
- Nikah.com, Pure Matrimony, Zauj/NikahForever, LoveHabibi, Muslima, SingleMuslim and InshAllah for international matrimonial positioning and journey comparisons.
- Barakameet, MyNikahGuide, NikahNamah, Uganda Muslim Marriage Bureau and Noble Marriage Uganda as additional user-identified research targets.

Competitor feature statements and market/scale figures are vendor or marketplace descriptions unless independently audited. They are not verified performance or market-share data.

**AMMB product implications**
- Marriage intent and bureau workflows should be first-class, not an imitation of swipe-based social dating.
- Members control profile fields, images, contact channels and relationship-status visibility.
- Wali/family access is scoped, time-bound, auditable and revocable—not blanket account access.
- Verification must state exactly what was checked; one check must not imply all identity, age or marital-status claims are verified.
- Matching and search should explain eligibility without exposing unnecessary sensitive attributes.
- Messaging/media require blocking, reporting, retention, evidence and abuse-response controls.
- Cross-border flows require explicit language, currency, time-zone and jurisdiction handling.

### 2.3 Security, privacy, accessibility and AI standards

| Baseline | AMMB application |
|---|---|
| GDPR and EDPB guidance | Lawful basis, special-category analysis, DPIA, privacy by design, data rights, retention and transfers |
| UK GDPR / Data Protection Act | UK launch dossier, rights, transfers and marketing rules |
| Uganda Data Protection and Privacy Act 2019 | Local registration applicability, cross-border transfers, security and rights |
| Nigeria Data Protection Act 2023 | NDPC obligations, lawful basis, impact assessments and transfers |
| Kenya Data Protection Act 2019 | ODPC obligations, sensitive data, impact assessments and transfers |
| Ghana Data Protection Act 2012 | Registration, purpose limitation, security and rights |
| South Africa POPIA | Special personal information, operator agreements and cross-border transfers |
| OWASP ASVS 5.0 | Testable application security requirements |
| OWASP Top 10 2025 / API Security Top 10 2023 | Web/API threat and negative-test coverage |
| WCAG 2.2 AA | Keyboard, screen-reader, contrast, focus, zoom/reflow and accessible authentication |
| NIST AI RMF and Generative AI Profile | Governed agent lifecycle, evaluation, monitoring and incident response |
| EU AI Act | Risk classification and applicable obligations by system/use case |
| PCI DSS | Payment-card security responsibilities and provider boundaries |

NIST's Super Intelligence Risk Management Framework 2.0 was identified in the research snapshot as a draft for public comment, not a final standard. Standards research is not legal advice, audit certification or evidence of AMMB compliance.

### 2.4 Country launch matrix

Initial launch dossiers must be reviewed separately for:
- EU/EEA: GDPR, national supervisory authorities, special-category data, DPIAs and transfers.
- United Kingdom: UK GDPR, Data Protection Act 2018 and ICO guidance.
- Uganda: Data Protection and Privacy Act 2019 and PDPO requirements.
- Nigeria: Nigeria Data Protection Act 2023 and NDPC requirements.
- Kenya: Data Protection Act 2019 and ODPC requirements.
- Ghana: Data Protection Act 2012 and Data Protection Commission requirements.
- South Africa: POPIA and Information Regulator requirements.

Every market dossier must also assess age/minor exclusion, consumer protection, marriage-related records, local support, payments/tax, incident reporting, retention, transfer mechanisms and local counsel sign-off. A single global privacy notice is not sufficient.

### 2.5 Research source register

The detailed research and primary-source links are maintained in:
- `docs/ROUND333_GLOBAL_ECOSYSTEM_RESEARCH_REFRESH_2026-12-20.md`
- `docs/WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_AND_LIVE_STATUS_2026-12-20.md`
- `docs/ROUND326_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_AND_LIVE_AUDIT_2026-12-20.md`

Primary reference URLs include:
- https://asvs.owasp.org/
- https://owasp.org/Top10/2025/
- https://owasp.org/www-project-api-security/
- https://www.w3.org/TR/WCAG22/
- https://www.nist.gov/itl/ai-risk-management-framework
- https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- https://www.pcisecuritystandards.org/

## 3. Verified implementation status on canonical main

| Domain | Source status | Runtime / production status |
|---|---|---|
| React/Vite/TypeScript frontend | Preview workspace, navigation shell, accessibility foundations and 249-entry assigned ISO alpha-2 catalogue | Preview only; complete frontend not integrated |
| Server | Selected Mongoose models, tenant context/query-safety, privacy and validation helpers | No complete API bootstrap/routes/services/workers accepted |
| Account security | Lifecycle and MFA/session foundations | Authenticated API/runtime integration pending |
| Member profile and data rights | Profile/data-rights lifecycle contracts; evidence required for approvals; tenant scope enforced | API/database integration and browser acceptance pending |
| Discovery and matching | Search/preferences and policy foundations | Live matching, ranking and persistence pending |
| Introductions and Wali/family | Lifecycle/consent contracts | Runtime permissions and end-to-end flows pending |
| Verification and moderation | Case/evidence/appeal contracts and foundations | Operational reviewer workflows pending |
| Safety and blocking | Lifecycle and policy foundations | Authenticated runtime and staff operations pending |
| Messaging/media | Contracts and interface planning | No production messaging/media service accepted |
| Billing and membership | Entitlement, invoice and lifecycle contracts | Payment provider, ledger, refunds and reconciliation pending |
| Chapters/events/community | Source contracts and selected UI foundations | Complete chapter services and live operations pending |
| Autonomous agent | Policy, allowlist, approval, idempotency, lease, cancellation and recovery state-machine contracts | No durable authenticated agent runtime |
| MAC | Provider-independent deployment planning and production approval guards | No vault, registry, provider adapters, environment sync or live deployment |
| MAD | Selected administrative foundations | Full administration and tenant operations pending |
| Audit/privacy/erasure | Models, helpers and lifecycle contracts | Durable transactional audit, operational erasure and legal-hold runtime pending |
| Global operations | Research and selected country dataset | Localisation, RTL, currency/time-zone and jurisdiction acceptance pending |
| Build/release | Frontend isolated build/test CI | Root full-app reproducible install/build and live deployment acceptance pending |

The frontend preview must not represent account/role/tenant selectors as real authentication or authorization. Server-derived tenant identity and permissions must govern every protected operation.

## 4. New merged security changes

### PR #335 — autonomous-agent persisted-run integrity

- PR: https://github.com/AMMBureau/ammbureau/pull/335
- Merge commit: `3bddd12ec8218169365af64cb53e58f2b5a006e1`
- Change: every lifecycle transition now validates the persisted run's idempotency key, risk enum and lifecycle status before state changes.
- Regression tests cover missing/blank idempotency keys, unknown risk values and unknown statuses.
- All five pre-merge checks passed; all four post-merge checks passed.

This closes a malformed persisted-record edge where absent run and approval idempotency keys could compare equal. It does not replace a durable atomic idempotency ledger, database constraints, cryptographic approvals or authenticated worker runtime.

### PR #336 — MAC production approval prototype hardening

- PR: https://github.com/AMMBureau/ammbureau/pull/336
- Merge commit: `2f45f558c02883cf943bd62e432deeebeceb3016`
- Change: production release approvals must be explicit own properties with exact boolean `true`; inherited prototype values and array-shaped approval containers are rejected.
- Regression tests cover inherited approval flags and malformed containers.
- All five pre-merge checks passed. Post-merge CI status is recorded against the exact merge commit and must be fully green before treating the merge as post-merge verified.

This is deployment-plan contract hardening only. It does not implement MAC's vault, deployment registry, provider adapters, environment synchronization or release orchestration.

## 5. Historical source recovery revalidation

Targeted Library semantic searches for:
- the exact reported 322-file Round68 archive SHA-256 `6c8f5c590530de712af8a65976239d2bee12c3a19946a701eb2e8a0961774ad4`;
- Round72–76 patch payloads; and
- Round20/Round23/Iteration16 source archive manifests

surfaced manifests, status reports, offline test logs and `ROUND68_VERIFICATION_SUMMARY.md`, but did not surface a raw ZIP payload matching the 322-file target hash. This is a bounded semantic-search finding, not proof that no copy exists anywhere.

The Round349 distinction remains controlling:
- Manifest index 68 is `AMMBureau_latest_no_omission_audit_remediation.zip`, SHA-256 `afefadc8106f86a062c9f51cc7fc0dcdb71ee339c024fb593f8c216131b9f511`, with 133 manifest entries and 121 inventory files.
- This is not the separately reported 322-file Round68 payload with SHA-256 `6c8f5c590530de712af8a65976239d2bee12c3a19946a701eb2e8a0961774ad4`.
- Round72–76 manifest entries are not proof that corresponding exact ZIP payloads are available or verified.

Do not substitute similarly numbered archive records, fabricate missing payloads or bulk-overlay recovered candidate source. Round20/Round23/Iteration16 reconciliation remains provenance-first and path-by-path.

## 6. Parallel workstreams and acceptance order

| Priority | Workstream | Required next deliverables |
|---|---|---|
| P0 | Source recovery | Locate exact missing archives/patches; verify hashes, ZIP CRC, manifests and parent lineage; reconcile Round20/Round23/Iteration16 divergences |
| P0 | Complete frontend | Integrate all member, Wali, staff, moderation, community, MAC/MAD and agent journeys against server-authoritative APIs |
| P0 | Backend/runtime | Complete server bootstrap, authentication, authorization, routes, services, workers, persistence and migrations |
| P0 | Agent runtime | Durable queue/run store, atomic idempotency, signed approvals, sandbox, atomic budgets, tool adapters, monitoring and human handoff |
| P0 | Security/privacy | Tenant isolation at API/database boundaries, durable audit/outbox, consent, erasure, legal holds and evidence retention |
| P1 | MAC/MAD | Secret vault, registry, provider catalogue/adapters, environment sync, demo-data lifecycle, approvals, releases, rollback and admin UX |
| P1 | Trust/commercial | Verification, scam/duplicate detection, moderation, payments, refunds, support and reconciliation |
| P1 | Community | Chapter finances, events, mosque/service-provider directories and local operations |
| P2 | Globalization | Country launch packs, localization/RTL, accessibility, currencies, time zones and legal sign-off |
| P2 | Reliability | Reproducible root build, browser E2E, load/abuse testing, monitoring, backup/restore and disaster recovery |

Each workstream proceeds independently where dependencies permit. Shared API/security contracts and source-lineage dependencies must be reconciled before integration.

## 7. Requirement and release gates

The 97 requirements and 26 workstreams remain authoritative. Every requirement remains **UNVERIFIED — NOT ACCEPTED** until its exact source, automated tests, runtime evidence and acceptance owner are recorded.

Production remains **NO-GO** until:
1. Complete frontend and backend are integrated.
2. Clean reproducible root dependency installation and full build pass.
3. Authenticated API, tenant isolation and authorization are verified.
4. Member/Wali/staff/admin browser journeys pass.
5. Messaging, verification, moderation, payments and support work in integrated runtime.
6. MAC performs secure connected-provider deployments, health checks, rollback and recovery.
7. The autonomous agent safely executes, stops, recovers and hands off in a live authenticated deployment.
8. Privacy, audit, retention, export, erasure and legal holds are operational.
9. Backup and restore, monitoring and incident procedures are tested.
10. Regional legal, accessibility and operational reviews are accepted.

## 8. Security and source-control constraints

- Never commit secrets, credentials, personal member data or production configuration values.
- Keep provider credentials and database secrets in MAC's intended secret-vault boundary.
- Never claim provider connectivity, live deployment, production readiness or unattended background agent activity without evidence.
- Preserve exact source hashes, archive parentage and PR-head CI evidence.
- Do not merge stale, partial or provenance-mismatched recovery drafts merely to reduce the open-PR queue.

**Current decision: continue autonomous, reviewable source changes and parallel workstreams; production remains NO-GO.**
