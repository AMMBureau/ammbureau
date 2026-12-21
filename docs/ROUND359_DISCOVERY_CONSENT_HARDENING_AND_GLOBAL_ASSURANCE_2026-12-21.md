# Round359 — discovery consent hardening and current global assurance checkpoint

**Date:** 21 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Base:** `main` after PR #354  
**Release decision:** **PRODUCTION NO-GO**

## 1. New implementation delivered

PR [#354](https://github.com/AMMBureau/ammbureau/pull/354) fixes a prototype-inheritance edge case in `server/memberPrivacy.mjs`. Discovery field consent is now accepted only from an own property of `discoveryFieldVisibility`; inherited values cannot grant permission to expose a profile field. An explicit own `false` continues to override legacy consent, and the legacy fallback remains available only when no own field-level setting exists.

Regression coverage was added to `scripts/tenant-query-safety-tests.mjs` for inherited-only consent and mixed own/inherited visibility objects.

Exact PR-head commit: `0ee8ec2a4510bb987f29fb2a304c9f988b82f030`. Both PR-head workflows passed:
- AMMB recovery governance checks — run 1197.
- Tenant query safety — run 85.

PR #354 was squash-merged at `33fc52dac26b51efd5a732322f6e0ed346796b88`. Subsequent push-triggered post-merge workflows also completed successfully: Tenant query safety run 86 and AMMB recovery governance run 1198. Both exact PR-head workflows and these post-merge workflows are green.

## 2. Refreshed implementation inventory

A fresh recursive tree inspection of canonical `main` identified **28 frontend lifecycle/policy modules and 28 paired test files**. They cover:

- Account security and MFA lifecycle contracts.
- Agent policy and execution lifecycle contracts.
- Chapter membership, service directory and event lifecycle.
- Data-rights processing and consent ledger.
- Deployment-provider contract.
- Discovery eligibility and saved searches.
- Introductions and Wali consent.
- Invoice reconciliation, membership entitlements and provider webhooks.
- Member profile, blocking and media lifecycle.
- Notifications and private messaging.
- Safety cases, verification cases and support cases.
- Tenant lifecycle and tenant staff access.

These are meaningful source and contract-test foundations. They are not equivalent to complete authenticated APIs, durable persistence, integrated user journeys or live operational services. The frontend application shell still explicitly identifies itself as preview; the role selector is not authorization, and country preferences remain browser-session state rather than live member discovery filters.

The server tree includes Mongoose domain models, tenant context/query safety, member discovery projection and validation helpers. No complete API bootstrap or live authenticated database-backed application was established by this inspection.

## 3. Whole ecosystem research scope

The global programme remains organized across 15 domains:

1. Identity, authentication and account security.
2. Member profiles, consent, privacy and data rights.
3. Discovery, matching relevance and explainability.
4. Introductions, scheduling and marriage journey.
5. Wali/family invitation, scoped access and revocation.
6. Private messaging, media and notifications.
7. Verification, trust, safeguarding and moderation.
8. Bureau staff, matchmakers, support and complaints.
9. Chapters, mosques, community services and events.
10. Memberships, subscriptions, payments, refunds and reconciliation.
11. MAC deployment control plane and environment governance.
12. MAD tenant, platform and operational administration.
13. Autonomous agents, multi-agent orchestration, memory and RAG.
14. Database, tenant isolation, audit, retention, erasure and resilience.
15. Localization, accessibility, currencies, time zones and country launch readiness.

Benchmark references include Muzz, Salams, Pure Matrimony, Nikah.com, SingleMuslim, Muslima, LoveHabibi, Zeegah, Wali Marriage, Zauj/NikahForever, InshAllah, Barakameet, MyNikahGuide, NikahNamah, Uganda Muslim Marriage Bureau and Noble Marriage Uganda. Competitor feature statements must be revalidated against official listings and are not independent security audits.

## 4. Current primary-source assurance references

- **Uganda Data Protection and Privacy Act, Cap. 97:** the current consolidated legal text describes accountability, fair/lawful processing, minimisation, retention, transparency, data quality and safeguards. It also addresses purpose specification, information to data subjects, retention, cross-border processing and security measures. Source: https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31
- **Uganda Personal Data Protection Office:** the regulator portal provides registration, register search, complaints and breach-reporting services. AMMB must assess its registration obligations and operational reporting duties with local counsel. Source: https://pdpo.go.ug/
- **OWASP ASVS 5.0.0:** current stable application-security verification baseline, published 30 May 2025. Source: https://asvs.owasp.org/
- **OWASP AISVS 1.0:** current stable AI-security verification catalogue; 1.01 development material is not the stable release. Source: https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs
- **WCAG 2.2:** W3C recommends using the current WCAG 2.2 guidelines; it is also approved as ISO/IEC 40500:2025. Source: https://www.w3.org/TR/WCAG22/ and https://www.w3.org/press-releases/2025/wcag22-iso-pas/
- **NIST AI RMF:** governance and risk-management reference for the agent lifecycle. Source: https://www.nist.gov/itl/ai-risk-management-framework
- **Payment assurance:** minimize card-data handling through appropriately assessed payment providers and document AMMB/provider PCI DSS responsibilities. Source: https://www.pcisecuritystandards.org/

These references are engineering/compliance planning inputs, not legal advice, independent certification or a declaration of compliance.

## 5. Parallel workstreams still required

### P0 — source recovery and complete application
- Reconcile Round20, Round23 and Iteration16 by exact source hashes, parents, path-level diffs and test provenance.
- Recover the exact Round68 322-file archive and missing Round72–76, Round129–131 and Round161–163 payloads; do not fabricate or overlay incomplete archives.
- Integrate recovered frontend source only after conflict, security and regression review.
- Complete frontend journeys and connect them to authenticated APIs.

### P0 — backend, tenant security and data lifecycle
- Implement API bootstrap, authentication/session/MFA, server-derived tenant identity, authorization, persistence, migrations and rate limits.
- Test cross-tenant denial, object-level authorization, CSRF/CORS/CSP and durable audit in disposable multi-tenant runtime.
- Turn data-rights, consent, moderation, verification, messaging and notification contracts into durable server workflows.
- Verify erasure through databases, object storage, logs, backups and legal holds.

### P0 — autonomous agent
- Durable queues/runs, trusted worker identity, atomic lease fencing, cancellation, retries and idempotency.
- Signed approvals, least-privilege tools, sandboxing, atomic budgets, kill switch and secret isolation.
- Tenant-bound memory/RAG, data-rights propagation, citations, evaluation, adversarial tests and human handoff.

### P1 — MAC/MAD, commercial and community
- Vault-backed secret references, provider capability registry/adapters, deployment registry, redacted environment sync, drift detection, approvals, health checks and rollback.
- Tenant administration, chapter lifecycle, service directory, events, subscriptions, payment webhooks, invoices, refunds and reconciliation.
- Localization, time-zone/currency support, accessibility and country-specific legal packs.

### P0 — build and operations
- Reproducible whole-project clean install and build, backend build, browser E2E, observability, backup/restore, incident response and disaster recovery.
- Verify main branch protection/ruleset enforcement with repository administration; connector-reported repository permissions do not prove protection is enabled.

## 6. Release gates

The 97 requirements and 26 workstreams remain unaccepted until each has traceable source, tests, runtime evidence and operational acceptance. Production remains **NO-GO** until the complete authenticated application, tenant boundaries, member/Wali/staff journeys, agent, MAC/MAD, privacy, safeguarding, payments, backups, accessibility and country legal approvals are verified.

No secrets, production credentials or private member data are included in this record.
