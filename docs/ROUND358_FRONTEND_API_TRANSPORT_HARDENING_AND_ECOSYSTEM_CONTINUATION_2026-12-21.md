# Round358 — frontend API transport hardening and ecosystem continuation

**Date:** 21 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Base:** `main` after PR #352  
**Release decision:** **PRODUCTION NO-GO**

## 1. Change delivered

PR [#352](https://github.com/AMMBureau/ammbureau/pull/352) hardened `frontend/src/apiClient.mjs` by normalizing caller-provided headers into a null-prototype map. This prevents inherited object members from being treated as ordinary supplied header properties and ensures prototype-named values remain explicit own data properties.

A regression test was added in `frontend/src/apiClient.test.mjs`. The exact PR head `99366ef3106a2fa44fbfca2fef06180e088ecc3f` passed the GitHub Actions job **AMMB frontend build and tests**: lockfile install, TypeScript/Vite build and frontend contract tests all completed successfully. PR #352 was squash-merged at `e59fa847512b83367d06e548454f4d799bc816d7`.

A separate push-triggered workflow run was not returned for the merge commit at the time of this report. PR-head checks are therefore recorded as passed; no additional post-merge run is claimed.

## 2. Scope boundary

This is a bounded browser transport hardening increment. It does not provide server authentication, authorization, tenant derivation, backend CSRF enforcement, API bootstrap, persistence or live application integration. The frontend remains a preview workspace until these layers are integrated and verified.

## 3. Whole ecosystem status carried forward

The authoritative whole-ecosystem baseline remains [Round357](./ROUND357_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_AND_IMPLEMENTATION_AUDIT_2026-12-21.md). It covers identity/security; profiles/privacy; discovery/matching; introductions; Wali/family; communications; trust/safeguarding; bureau operations; community; memberships/payments; MAC; MAD; autonomous intelligence; data/infrastructure; and global readiness.

Research baselines include Muzz and Salams product disclosures; Uganda, Nigeria, Kenya, Ghana, South Africa, UK and EU/EEA privacy regimes; OWASP ASVS/AISVS; WCAG 2.2 AA; NIST AI RMF; EU AI Act; and PCI DSS. Vendor statements are not independent audits; framework references are not compliance certification or legal advice.

## 4. Remaining parallel workstreams

1. **P0 source recovery:** reconcile Round20/Round23/Iteration16 with exact hashes and provenance; recover and validate missing historical patch/archive payloads; do not overlay divergent candidates blindly.
2. **P0 frontend:** replace generic preview panels with complete member, Wali/family, staff, moderation, MAC/MAD and audit workflows; integrate authenticated API calls; add browser journeys and WCAG 2.2 AA evidence.
3. **P0 backend:** implement API bootstrap, authentication/session/MFA, server-derived tenant context, authorization, persistence, migrations, rate limits and disposable multi-tenant runtime tests.
4. **P0 agent:** durable queue/run persistence, atomic lease fencing, signed approvals, least-privilege tools, sandboxing, budgets, kill switch, human handoff, memory/RAG governance and adversarial evaluation.
5. **P0 privacy/safeguarding:** transactional audit/outbox, evidence access logs, consent, retention, legal holds, export/erasure orchestration, abuse reporting and operational escalation.
6. **P1 MAC/MAD:** secret vault, deployment registry, provider capability adapters, redacted environment sync, drift checks, release approvals, health checks, rollback and tenant governance.
7. **P1 commercial/community/global:** chapters/events/services, support, subscriptions, invoices/refunds, provider webhooks, localization, currencies, time zones and country-specific legal review.
8. **P0 release engineering:** clean reproducible whole-project install/build, backend build, browser E2E, monitoring, backup/restore, incident response and disaster recovery.

Shared-file changes must be serialized and reconciled against current `main`; independent workstreams can proceed in parallel where dependencies and source provenance permit.

## 5. Release gates

Production remains **NO-GO**. The 97 requirements and 26 workstreams remain unaccepted until each has traceable source, tests, risk-appropriate runtime evidence and operational acceptance. A frontend preview, model/contract, isolated test or dry-run does not establish a live service.

No secrets, production credentials or private member data are included in this change.
