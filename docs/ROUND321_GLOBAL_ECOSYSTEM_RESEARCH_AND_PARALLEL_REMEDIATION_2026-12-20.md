# Round321 — global ecosystem research, implementation status and parallel remediation

**Date:** 20 December 2026  
**Baseline:** canonical `main` after PR #273 and PR #276  
**Release decision:** **NO-GO** — merged policy/domain contracts do not certify authenticated end-to-end operation.

## 1. Executive summary

The latest verified repository contains additional merged work beyond the previous Round316 report. This update records:
- PR #265: reviewed member profile lifecycle.
- PR #266: tenant-, consent-, age-, country-, block- and safety-aware discovery eligibility.
- PR #271: member-controlled block/unblock lifecycle.
- PR #272: category/channel notification preference lifecycle.
- PR #273: private saved-search lifecycle.
- PR #268 and #276: documentation consolidations for these delivery groups.

PR #273 was merged at `9bdcfdd02e41e7482b369bd2f391ca21063683c6`. Its three PR-head workflows passed; post-merge frontend build/test and recovery-governance workflows also passed. PRs #265/#266/#271/#272 have their post-merge frontend/recovery checks verified as successful. PR #276 documentation/governance check passed. These checks cover the isolated frontend workspace, pure contracts and recovery governance—not complete live application journeys.

PR #274 is a duplicate block lifecycle branch superseded by #271. PR #275 and #277 are stale documentation branches superseded by merged status updates. Do not revive or merge these branches. Open recovery PRs #149, #60, #59, #43 and #37 remain evidence/candidate work; they are not automatically mergeable without payload integrity and source-lineage reconciliation.

## 2. Global competitor research

Research references:
- Barakameet — West African and diaspora positioning, bilingual audience, optional Wali involvement: https://barakameet.com/
- LoveHabibi — international Arab/Muslim/multicultural community and marriage use cases: https://www.lovehabibi.com/
- Nikah.com — global Muslim matrimony, location/language discovery and mobile experience: https://muslim.nikah.com/
- Pure Matrimony — practising-Muslim marriage positioning, structured member journey and optional Wali involvement: https://purematrimony.com/
- Additional comparison set: Muzz, Salams, Muslima, Alkhayri, Farata, Dewalya and Mektoube.

AMMB opportunity: a serious marriage-intent service with African market depth, family/Wali participation, accountable verification, robust safety and multi-bureau governance. Competitor descriptions are research inputs, not independently audited product claims.

## 3. Global standards and jurisdictional research

### Security and engineering
- OWASP ASVS 5.0.0 (stable, published 30 May 2025): https://asvs.owasp.org/
- OWASP API Security Top 10: https://owasp.org/API-Security/
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- NIST AI Risk Management Framework: https://www.nist.gov/itl/ai-risk-management-framework
- NIST agent identity design tenets: https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems
- Australian Cyber Security Centre guidance on careful adoption of agentic AI: https://www.cyber.gov.au/publication/careful-adoption-of-agentic-ai-services

### Privacy and country obligations
- GDPR, including Chapter V international transfers: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
- Kenya ODPC 2026 cross-border transfer guidance: https://www.odpc.go.ke/
- Uganda NIRA civil-registration and Muslim marriage information: https://www.nira.go.ug/publications/civil-registration-everything-you-need-to-know
- Country-by-country legal review is required for every target jurisdiction. Do not treat a continental framework or another country's guidance as automatic permission to transfer or process personal data.

AMMB handles highly sensitive relationship, religious, family, identity and possibly biometric/evidence data. Require data minimisation, purpose limitation, explicit and recorded consent where applicable, privacy impact assessments, retention schedules, rights workflows, transfer assessments, encryption and tightly scoped staff access.

### Agent governance implications
Every agent needs a distinct identity and traceable human/org task origin. Delegated authority must attenuate at every sub-agent/tool boundary. Approval thresholds must be deterministic and enforced outside the model. High-impact actions (identity decisions, enforcement, member deletion, payment movement, secret rotation, production deployment and audit deletion) require designated human approval. Provide stop/kill, replay-safe idempotency, durable logs, monitoring and incident response.

## 4. Verified implementation inventory

| Area | Canonical-main evidence | Boundary / remaining work |
|---|---|---|
| Frontend preview | React/Vite/TypeScript workspace and CI | Not the complete recovered product frontend |
| Country catalogue | 249 country/territory entries | Validate legal/service availability by jurisdiction |
| Tenant/privacy foundations | Selected query/model helpers and contract tests | Runtime isolation and authenticated API acceptance outstanding |
| Profile lifecycle | PR #265 | No complete CRUD/media/API service |
| Discovery eligibility | PR #266 | Server-derived facts and database query enforcement outstanding |
| Saved searches | PR #273 | No persistent API, scheduler or notification service |
| Member blocking | PR #271 | No universal enforcement in search, messaging, media and fanout |
| Notification preferences | PR #272 | No provider delivery, quiet hours, receipts or complete worker enforcement |
| Introductions, Wali/family | Earlier lifecycle contracts | Authenticated API, persistence and operational workflows outstanding |
| Verification and appeals | PR #251 lifecycle contract | Evidence custody, reviewer runtime and vendor integrations outstanding |
| Support, membership, chapters, events | PRs #244–#246 | Operational services and transactions outstanding |
| Messaging/media | PR #248 and media safety foundations | Live delivery, storage, scanning and access enforcement outstanding |
| Billing | PR #259 invoice/refund lifecycle | Provider execution, webhook verification, accounting and finance APIs outstanding |
| Agent | PR #236 policy foundations and later agent contracts | Full authenticated orchestrator/tool runtime outstanding |
| MAC/MAD | Provider-neutral planning and lifecycle contracts | Live vault, adapters, sync, deployment/release operations outstanding |
| Recovery/governance | CI and recovery evidence | Source archives and lineage reconciliation remain open |

Do not label any of the above as a complete production feature solely because a pure helper or frontend preview exists.

## 5. Parallel remediation lanes

### Lane A — provenance and application recovery (P0)
Reconcile Round20, Round23 and Iteration16 against every subsequent security/privacy change. Preserve hashes and manifests. Recover missing Round68, Round72–76, Round129–131 and Round161–163 payloads. Resolve Round221 identity mismatch. Do not overlay incomplete archives.

### Lane B — complete application and frontend (P0)
Recover authentic root package manifests and lockfile, full frontend source, API bootstrap, route/service/worker graph, database migrations and environment schema. Prove clean install, deterministic build, type-check, unit tests and authenticated browser journeys.

### Lane C — core member services (P1)
Integrate profiles, server-enforced discovery eligibility, saved-search persistence/scheduling, introductions, Wali/family, verification, blocking, messaging/media and notification preferences. Enforce blocks before query results, sends, downloads and notification fanout.

### Lane D — trust, safety and privacy (P1)
Complete evidence custody, moderation assignment/escalation, independent appeals, consent versioning/revocation, privacy request/erasure execution, retention, legal holds and durable audit/outbox transactions.

### Lane E — global operations and commerce (P1)
Complete tenant/chapter provisioning, memberships, events, billing providers, invoice settlement/refunds, support, finance reconciliation, country availability and localised policy content.

### Lane F — MAC/MAD (P1)
Deliver secret vault integration, provider-neutral adapters, environment synchronization, deployment registry, approvals, release orchestration, backups, restore, rollback and provider health checks. Never store credentials in Git.

### Lane G — autonomous agent (P1)
Implement agent identity, delegated mandates, attenuated permissions, signed approval records, tool sandbox, atomic budgets, idempotency, task persistence, retries, audit, monitoring, emergency stop and controlled integrations.

### Lane H — global release readiness (P2)
Complete WCAG 2.2 acceptance, Arabic RTL/localisation, privacy/legal review per launch country, threat modelling, penetration testing, disaster recovery exercises, support escalation and authenticated staging E2E.

## 6. Parallelisation and merge controls

- Keep workstreams in independent branches with a shared versioned API/domain contract.
- Rebase before review; reject stale or duplicate branches.
- Run the exact frontend build/test, navigation tests, tenant/privacy contracts and recovery governance for every relevant PR head.
- Require post-merge verification before claiming integration success.
- Merge only when CI is green, source lineage is proven and no tenant/privacy invariant regresses.
- Keep production credentials and member personal data out of source, docs, fixtures and CI logs.

## 7. Release gate

Production remains **NO-GO** until complete source recovery and integrated build are reproducible; authenticated APIs and workers are tenant-isolated; all core journeys pass browser E2E; privacy, security and accessibility gates pass; external providers are verified; backups/restore/rollback are demonstrated; and the autonomous agent operates within tested mandates and approval boundaries.

## 8. Next acceptance evidence

Each lane must produce: source PR, tests, exact commit SHA, CI run IDs and conclusions, security/privacy review, operational evidence where applicable, and an updated requirement-to-test crosswalk. The 97-requirement register and 26 workstreams remain authoritative; this report does not replace them.
