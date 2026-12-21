# Round357 — whole ecosystem global research and implementation audit

**Date:** 21 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Base:** `main`  
**Release decision:** **PRODUCTION NO-GO**  
**Evidence rule:** distinguish source present, isolated tests passed, integrated runtime verified and production approved. A preview, contract, mock, research report or isolated test is not a live service.

## 1. Executive status

Canonical `main` contains a React 19/Vite/TypeScript frontend preview workspace, navigation shell, accessibility-oriented navigation behavior, a 249-entry assigned ISO 3166-1 alpha-2 country/territory dataset, browser-local discovery country preferences, selected server-side tenant/privacy helpers and Mongoose domain models. Focused navigation and lifecycle tests, frontend build/test workflows and recovery/governance CI have passed on prior exact commits.

The current `frontend/src/App.tsx` is explicit that it is a preview: the tenant context is disconnected; the role selector changes navigation preview only and does not grant permissions; profile, introductions, verification and chapter activity are not connected; discovery country preferences are browser-local and do not filter live results. Most named areas are navigation destinations whose content remains a generic preview panel.

The `server/` directory contains models and security/tenant foundations, not a verified complete API bootstrap, authenticated route/service layer, durable worker system or live database integration. No evidence reviewed for this report proves a live authenticated deployment.

The 97 requirements and 26 workstreams remain unaccepted until requirement-level source, test, runtime and operational evidence is recorded. **Production remains NO-GO.**

## 2. Whole ecosystem scope

AMMB must be delivered as one governed multi-tenant ecosystem covering:

1. **Identity and access:** registration, login, email/phone verification, MFA, passkeys, recovery, sessions, account appeals and role/tenant authorization.
2. **Member profile and privacy:** profile lifecycle, preferences, visibility, consent, notifications, export, correction, deletion and retention.
3. **Discovery and matching:** search, country/region/age/gender and preference filters, saved searches, pagination, ranking, relevance, explainability, abuse/duplicate detection and scam signals.
4. **Introductions:** request, accept/decline, Wali review, meeting coordination, status history and follow-up.
5. **Wali and family:** invitations, verified relationships, scoped delegated access, consent, approval, expiry and revocation.
6. **Communications:** private messaging, notifications, voice/video, media, safety controls, reporting and evidence retention.
7. **Trust and safeguarding:** identity/profile verification, blocking, reports, triage, moderation, appeals, escalation, legal holds and evidence access audit.
8. **Bureau operations:** matchmakers, counselors, staff roles, support, complaints, assignment, service levels and case outcomes.
9. **Community:** chapters, mosques, local services, events, education, chapter staff and chapter financial administration.
10. **Commercial services:** plans, memberships, subscriptions, invoices, payments, refunds, cancellation, reconciliation, provider webhooks and multi-currency support.
11. **MAC control plane:** provider-independent environments and workload profiles, provider catalogue/capabilities, secret vault, deployment registry, environment sync, drift detection, release orchestration, approvals, health checks and rollback.
12. **MAD administration:** tenant lifecycle, global/chapter policy, roles, configuration, feature flags, support operations, governance and oversight.
13. **Autonomous intelligence:** agent orchestration, planning, bounded tools, provider/model routing, governed memory, authorized retrieval/RAG, multi-agent delegation, approvals, human handoff, cost ceilings and evaluation.
14. **Data and infrastructure:** tenant isolation, database migrations, storage, audit/outbox durability, retention, erasure, backups, restore, incident response and disaster recovery.
15. **Global readiness:** localization, accessibility, language/currency/time-zone support, country legal packs, data residency/transfer assessment and market launch controls.

## 3. Global market and product research

### Product benchmark

- **Muzz:** its current first-party app listing describes selfie verification and optional ID verification, profile/photo privacy controls, screenshot protection, Wali/chaperone participation, targeted discovery filters, voice/video and paid membership. These are vendor claims and product descriptions, not an independent audit or proof of efficacy. Source: https://apps.apple.com/ug/app/muzz-where-muslims-marry/id969997496
- **Salams:** its current Google Play listing describes detailed profiles, selfie verification, screenshot protection, messaging/matching and paid Gold/Diamond membership. Treat marketplace descriptions and safety claims as vendor disclosures, not independent audit evidence. Source: https://play.google.com/store/apps/details?id=com.minderapps.minder

**AMMB product implication:** do not compete only on swipe/discovery features. Differentiate through transparent bureau workflows, accountable Wali/family participation, human-assisted introductions, local chapter/community operations, strong safeguarding, member data rights and clear consent/visibility controls. Avoid copying competitor claims without independently verifying the control.

### Regulatory and privacy scope

The launch plan must maintain country-by-country legal validation. Initial market sequence remains Uganda/East Africa, then wider Africa, UK/EU, North America and other regions, subject to launch readiness.

- **Uganda:** Data Protection and Privacy Act, 2019 (Chapter 97 consolidated text): https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31
- **Nigeria:** Nigeria Data Protection Act 2023 and NDPC oversight: https://ndpc.gov.ng/
- **Kenya:** Data Protection Act 2019 and ODPC guidance: https://www.odpc.go.ke/
- **Ghana:** Data Protection Act 2012 and Data Protection Commission: https://dataprotection.org.gh/
- **South Africa:** POPIA and Information Regulator: https://inforegulator.org.za/
- **United Kingdom:** UK GDPR and Data Protection Act 2018; ICO guidance: https://ico.org.uk/
- **EU/EEA:** GDPR and EDPB guidance: https://www.edpb.europa.eu/

These are source pointers, not legal opinions, DPIAs, transfer assessments or market launch approvals. Each country requires counsel/regulator-source validation for controller/processor roles, lawful bases, special-category data, children/age controls, retention, data subject rights, cross-border transfers, breach response, safeguarding and payments.

### Security, AI and accessibility assurance

- **OWASP AISVS 1.0** is a testable AI/ML security requirements catalogue and is intentionally complementary to general application security. Its published stable 1.0 must be distinguished from development work on 1.01. https://owasp.github.io/www-project-artificial-intelligence-security-verification-standard-aisvs-docs/
- **OWASP ASVS** should cover general application security; AISVS adds AI-specific verification for model, retrieval, memory, agent orchestration, tools and monitoring. AISVS does not replace ASVS authentication, session, authorization, secrets, infrastructure or supply-chain controls.
- **NIST AI RMF** should inform governance, measurement and risk treatment; it is not a substitute for executable technical tests. https://www.nist.gov/itl/ai-risk-management-framework
- **WCAG 2.2 AA** is the target accessibility acceptance baseline: https://www.w3.org/TR/WCAG22/
- **PCI DSS** scope must be minimized through payment-provider hosted/tokenized flows and validated with the acquiring/payment providers: https://www.pcisecuritystandards.org/

## 4. Implementation evidence on canonical main

| Area | What is present | What is not yet established |
|---|---|---|
| Frontend workspace | React 19/Vite/TypeScript workspace, package manifest/lockfile, navigation shell, responsive drawer/focus handling, dark theme toggle, route parsing/filtering, country dataset and local preference helper | Complete member/staff UI, authenticated routing, API integration, persisted profiles/search, browser E2E and production build/release |
| Country catalogue | 249 assigned ISO alpha-2 country/territory entries and search UI | Country-specific policy/legal packs, translated content, geospatial service and live discovery integration |
| Server foundations | Selected Mongoose models, tenant context/query-safety and privacy/security helpers | Complete API bootstrap, middleware, authenticated routes, services, migrations, durable queue and live MongoDB acceptance |
| Navigation | Allowlisted/encoded route parsing and regression tests | Server-derived authorization; client role preview is not access control |
| Agent lifecycle | Risk/policy, tool allowlist, approval/idempotency and worker lease lifecycle helpers; PR #342 lease-ID validation | Durable queue/run store, atomic lease fencing, signed approvals, sandbox, atomic budgets, provider/tool adapters, real workers and human handoff |
| MAC | Provider-independent deployment-plan contract and hardening against inherited/accessor-backed unsafe properties | Secret vault, deployment registry, provider adapters, environment sync, drift control, durable releases, health checks, rollback and live authenticated deployment |
| Privacy/data rights | Lifecycle contracts and safe attempt ceilings; selected audit/privacy foundations | Authenticated APIs, durable transactional audit/outbox, full model/artifact inventory, actual deletion, backup propagation, legal-hold runtime and live database tests |
| Trust/safety | Selected models and workflow contracts | Integrated verification, evidence store, moderation UI/API, appeals, escalation and operational safeguarding |
| Community/commercial | Navigation destinations and selected model/contract foundations | Live chapters/events, billing, payment webhooks, refunds, reconciliation and chapter finance |
| Build/CI | Focused frontend tests and prior frontend/recovery/governance workflows passed on exact commits | Reproducible whole-project clean install/build, backend build, disposable integrated environment, browser E2E, production observability and DR acceptance |

### Confirmed recent merged increments

- PR #340: MAC contract rejects accessor-backed approval/configuration-reference properties without invoking getters.
- PR #341: AI security and competitor research.
- PR #342: agent worker lease identifier validation for renew/complete/fail/acknowledge-cancel.
- PR #343: Salams and African privacy-source research.
- PR #344: data-rights processing/retry attempt ceiling validation.
- PR #345: Round354 security verification report.
- PR #347: frontend navigation regression tests.

These are bounded changes; none establishes a complete live service.

## 5. Parallel implementation workstreams and acceptance order

Run independent workstreams concurrently where source lineage and dependencies allow; serialize writes to shared files and reconcile all work against the same current main head.

### P0 — provenance and source recovery
- Reconcile Round20, Round23 and Iteration16 without overlaying divergent source blindly.
- Preserve exact source hashes, parent/patch lineage and file-level diffs.
- Recover Round68 322-file archive (recorded SHA-256: `6c8f5c590530de712af8a65976239d2bee12c3a19946a701eb2e8a0961774ad4`) and Round72–76, Round129–131, Round161–163 exact payloads.
- Keep incomplete or provenance-mismatched candidates in draft/hold state.

### P0 — frontend product completion
- Replace generic preview panels with complete, accessible member, Wali/family, matchmaker, support, moderation and administration workflows.
- Add authenticated route guards backed by server identity/permissions; remove any implication that preview role selection grants access.
- Integrate forms, loading/empty/error/success states, validation, audit-relevant confirmations and API contracts.
- Implement profile, discovery, introductions, Wali, verification, reports, messaging, chapters, events, notifications, MAC, MAD and audit surfaces.
- Add browser tests for member/Wali/staff/moderator/admin journeys and WCAG 2.2 AA checks.

### P0 — backend, persistence and tenant security
- Build API bootstrap, authentication/session/MFA, server-derived tenant/account context, authorization middleware, services, schemas, migrations and rate limits.
- Prove cross-tenant read/write denial, object-level authorization, CSRF/CORS/CSP and audit behavior in disposable multi-tenant MongoDB.
- Implement messaging, verification, moderation, subscriptions/payments, notifications and chapter services with idempotent webhooks.

### P0 — autonomous agent runtime
- Implement durable task/run queue, transactional state transitions, trusted worker identity, atomic lease fencing, bounded retries, cancellation and idempotency.
- Add signed approval records, least-privilege tool scopes, sandboxing, secret injection, atomic cost/token/time budgets and kill switch.
- Add consented memory inspect/export/correct/delete; tenant/user isolation; authorized RAG with source citations and deletion propagation.
- Add human handoff, redacted traces, model/provider routing, evaluation, adversarial testing and live runtime acceptance.

### P0 — privacy, audit and safeguarding
- Complete data inventory and data-flow maps; lawful basis/consent and retention rules per jurisdiction.
- Implement transactional audit/outbox, durable evidence access logs, legal holds, erasure orchestration, retry/reconciliation and backup lifecycle.
- Test abuse, impersonation, coercion, harassment, scam reports, safeguarding escalation and appeal fairness.

### P1 — MAC/MAD and release operations
- Implement vault-backed references, provider capability negotiation, disconnected deterministic dry-run, deployment registry and redacted environment synchronization.
- Add provider adapters only against verified capabilities; separate DNS/registrar from compute/runtime hosting.
- Add durable releases, approvals, health verification, promotion, rollback, backup/restore and tenant isolation.
- Implement MAD tenant lifecycle, global policy and operational oversight.

### P1 — community, commercial and global operations
- Implement chapters, events, services, staff roles, chapter finance and support.
- Add payment-provider integration, subscription lifecycle, invoice/refund/reconciliation and webhook replay protection.
- Add localization, translation workflows, currencies, time zones, accessibility and per-country compliance packs.

## 6. Release gates

Production stays **NO-GO** until all mandatory gates pass:
1. All 97 requirements individually traced and accepted with source hashes, tests, runtime evidence and owner sign-off.
2. Full frontend/backend integrated and reproducibly built from a clean install.
3. Authentication, server-side authorization and tenant isolation verified by automated tests and browser E2E.
4. Member, Wali, staff, moderator and administrator journeys pass in a disposable authenticated environment.
5. Messaging, media, verification, moderation, billing, refunds and community services operate end to end.
6. Agent runs safely with durable persistence, sandbox, signed approvals, bounded budgets, audit, recovery and human handoff.
7. MAC/MAD operations pass secret-leak, provider capability, deployment, health, rollback and backup/restore tests.
8. Privacy, audit, retention, legal hold, export and erasure operate across databases, object storage, logs and backups.
9. Accessibility, localization and country legal/safeguarding reviews are accepted.
10. Monitoring, incident response, disaster recovery and operational ownership are in place.

## 7. Evidence and decision discipline

- A UI preview is not an implemented service.
- A model/schema or contract is not an authenticated API.
- A passing unit test is not live integration.
- A dry-run deployment is not a deployment.
- A vendor feature claim is not independent security evidence.
- A source archive manifest is not the source payload.
- Never fabricate a missing lockfile, source archive, credential, CI result or runtime acceptance.
- Never commit secrets, production connection strings or private member data.
- Do not mark a requirement accepted until its risk-appropriate runtime and operational evidence is reviewed.

**Conclusion:** the repository has valuable frontend foundations, domain models, lifecycle/security contracts, focused tests and a growing research/traceability record. The dominant remaining work is source reconciliation and full authenticated application/runtime integration. Production remains **NO-GO**.
