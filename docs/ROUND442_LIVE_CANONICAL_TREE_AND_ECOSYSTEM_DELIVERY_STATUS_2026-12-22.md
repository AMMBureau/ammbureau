# Round442 — live canonical tree and ecosystem delivery status (22 December 2026)

## Executive status

Fresh recursive GitHub tree inspection after Round441 merge. This checkpoint separates committed implementation artifacts from live operational capabilities.

**Production decision: NO-GO.** The repository contains substantial frontend lifecycle contracts/tests and backend policy/model foundations, but the inspected canonical tree does not establish a complete authenticated server runtime, live autonomous-agent worker, or live MAC provider control plane.

## Canonical source snapshot

- Repository: `AMMBureau/ammbureau`
- Branch: `main`
- Commit: `ac257519771cfbd1da75ffd11bd389e3526456a8` (Round441 merge)
- Recursive tree: 627 entries, not truncated.
- Top-level counts: docs 420, frontend 84, recovery 60, server 38, scripts 9, GitHub workflows 6.
- Frontend package manifest and lockfile exist under `frontend/`; root `package.json` is absent.
- No root `src/` or `api/` tree exists.

These are path counts, not completion percentages.

## Whole-ecosystem global research map

The research baseline is indexed in [Round438](./ROUND438_GLOBAL_MARKET_JURISDICTION_AND_PRODUCT_ARCHITECTURE_RESEARCH_2026-12-21.md), [Round426](./ROUND426_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_REFRESH_2026-12-21.md), [Round423](./ROUND423_GLOBAL_ECOSYSTEM_RESEARCH_REGULATORY_UPDATE_2026-12-21.md), [Round420](./ROUND420_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_IMPLEMENTATION_AUDIT_AND_PARALLEL_DELIVERY_2026-12-21.md) and Round412 (historical research reference; the original report file is not present in the current repository tree).

Coverage includes:
1. Global Muslim matrimony market, segments, bureau operating models and product positioning.
2. Competitor/vendor-claim benchmarking: Muzz, Salams, Pure Matrimony, Nikah.com, SingleMuslim, Muslima, InshAllah, Mawada, Zauj and African/regional services.
3. Uganda launch model, Muslim marriage bureau operations, regional chapters and service directories.
4. Kenya, Nigeria, Ghana and South Africa market/regulatory expansion.
5. UK and EU/EEA privacy, identity, consumer and cross-border transfer requirements.
6. Marriage-intent, Wali/family participation, consent and religious/legal boundaries.
7. Member identity, account integrity, profile verification and abuse prevention.
8. Discovery, matching eligibility, member privacy and field-level visibility.
9. Introductions, appointment/meeting coordination and family workflows.
10. Trust and safety: reports, blocks, moderation, evidence, appeals and safeguarding.
11. Member messaging, media, notifications and provider webhook processing.
12. Payments, subscriptions, entitlements, reconciliation and PCI scope where applicable.
13. Multi-tenant SaaS boundaries, tenant administration, staff roles and isolation.
14. AI/agent governance, human approval, safety boundaries and autonomous execution.
15. RAG/knowledge ingestion, tenant/user partitioning, retention and deletion propagation.
16. MAC/MAD control plane, provider adapters, secrets/configuration, releases and observability.
17. Accessibility/localization, WCAG 2.2 AA and regional content requirements.
18. Cybersecurity, identity assurance, operational resilience, backups, incident response and recovery.

### Regulatory and assurance baseline

- Uganda: Data Protection and Privacy Act 2019; Regulations 2021 including Regulation 30 cross-border processing/transfer assessment; PDPO registration/reporting.
- Kenya: Data Protection Act 2019, General Regulations and ODPC guidance.
- Nigeria: Nigeria Data Protection Act 2023 and NDPC guidance.
- Ghana: Data Protection Act 2012 (Act 843) and DPC requirements.
- South Africa: POPIA, including section 72 transfers and special personal information.
- UK: UK GDPR, Data Protection Act 2018 and ICO guidance.
- EU/EEA: GDPR lawful basis, special-category data, data-subject rights, DPIA, security and international transfers.
- Assurance baselines: OWASP ASVS 5.0.0, NIST SP 800-63-4, WCAG 2.2 AA and NIST AI RMF. Payment controls apply when AMMB enters the relevant cardholder-data scope.

This is research, not legal advice or certification. Each market launch needs local counsel, actual data-flow/transfer mapping, controller/processor analysis, registration assessment and DPIA where required. AMMB's Wali or verification workflows must not be represented as legal marriage registration or a religious authority.

## What is implemented in canonical main

### Frontend workspace

- `frontend/package.json` and `frontend/package-lock.json` are present.
- `frontend/src/App.tsx` provides a workspace/navigation shell for profile, discovery, introductions, Wali/family, verification, reports, services, chapters, events, notifications, MAC, MAD, audit, settings and moderation.
- Frontend tree contains 84 paths, including 37 `.test.mjs` test files.
- Lifecycle/policy contracts exist for account security, agent policy/execution, deployment provider planning, API transport, chapters, events, data rights, discovery, introductions, invoices, member blocking/consent/media/profile, membership entitlements, notifications, private messaging, provider webhook inbox, safety cases, saved searches, tenant/staff access, verification and Wali consent.
- These are contract/state-machine and preview foundations. They do not by themselves implement authenticated server routes, persistent database transactions, delivery providers or a live workflow.

### Backend foundations

The 38 paths under `server/` include:
- Mongoose model definitions for accounts, members, tenants, introductions, Wali relationships, verification, reports, moderation cases/evidence/appeals, audit logs, notifications, data-rights requests and erasure records.
- Tenant context, tenant scope and tenant query-safety foundations.
- Member privacy policy/types, account-abuse risk policy, active data-rights request index preflight, independent data-rights review policy and validation contracts.

No `server/index.ts`, `server/security.mjs` or `server/authorization.ts` was found at those paths in the inspected tree. No server test files were present under `server/`; related dependency-free tests are under `scripts/`. The inspected tree does not prove a complete API/server runtime.

### CI and tests

Six workflows are present. The frontend build workflow defines Node 22, `npm ci` against `frontend/package-lock.json`, TypeScript/Vite build and frontend contract tests. Other workflows cover navigation, tenant/query-safety, account-abuse risk and recovery artifact integrity.

Round441's three recovery-governance jobs passed. Because that PR changed documentation only, those results are **not** evidence that the frontend production build or all frontend tests passed on this commit. The current tree snapshot is not a new frontend CI run.

## Module status and remaining acceptance

| Module | Current evidence | Remaining acceptance |
|---|---|---|
| Authentication/MFA | Account security lifecycle contract | Server session/JWT middleware, MFA cryptography/KMS, recovery, passkeys, authenticated routes and browser tests |
| Dashboard/profile | Workspace shell and profile lifecycle | Session-derived data, API persistence, consent-aware rendering, loading/error/empty states |
| Discovery/matching | Country/preference and eligibility contracts | Server filters, privacy enforcement, pagination, saved searches and two-tenant negative tests |
| Introductions | Lifecycle contract | Durable transactions, notifications, idempotency, Wali review and authorization |
| Wali/family | Wali consent contract | Invitation lifecycle, scoped access, revocation and audit |
| Verification | Verification lifecycle/model | Reviewer authorization, evidence handling, decision audit and appeals |
| Safety/moderation | Case/report/block/evidence/appeal foundations | Live workflows, assignment, enforcement, evidence storage, retention and human decision controls |
| Messaging/media | Lifecycle contracts | Authenticated storage, signed access, malware scanning, retention and delivery |
| Chapters/events/services | Multiple lifecycle contracts | Persistent APIs, permissions, moderation, payments/attendance and regional administration |
| MAC/MAD | Provider-neutral deployment plan contract | Registry, server-side secret refs, env sync/drift, adapters, approvals, staged deploy, health/rollback and telemetry |
| Autonomous agent | Policy and execution lifecycle contracts | Durable orchestrator/queue, identity, scoped tools, atomic budgets/leases, approval signatures, kill switch, partitioned memory, audit and handoff |
| Privacy/data rights | Models and review/erasure policy contracts | Backend rights routes, independent authorization, processor propagation, legal holds, deletion executor and evidence receipts |
| Tenant management | Models and tenant scope/query foundations | Authenticated provisioning, role/entitlement enforcement and adversarial isolation |
| Audit | Audit model and design candidates | Transactional outbox or fail-closed writes, immutable event integrity and end-to-end coverage |
| Accessibility/localization | Navigation/accessibility foundations and research | WCAG 2.2 AA audit, keyboard/screen-reader acceptance and locale/date/currency rules |
| Deployment/runtime | Frontend package lock and CI workflows | Root orchestration, server dependency graph, reproducible full-stack build, runtime secrets, DB/queue/object store, monitoring and restore rehearsal |

## Parallel delivery order

1. Complete the 66-path Round20/Iteration16 provenance and semantic register; verify every recovery archive and candidate patch independently.
2. Build identity/session/MFA and server authorization acceptance, preserving least privilege without deleting required moderation/privacy capabilities.
3. Complete tenant isolation, data rights, consent, retention, erasure and audit.
4. Complete moderation, evidence, appeal, Wali and safeguarding workflows.
5. Convert the frontend preview into authenticated routes and API-backed screens.
6. Operationalise the agent with durable queue/worker, approvals, scoped tools, budgets, leases/fencing, memory isolation and human handoff.
7. Operationalise MAC/MAD with provider-neutral control plane and Vercel/Namecheap/Bluehost adapters.
8. Restore clean full-stack install/build, browser E2E, two-tenant adversarial testing, backups/restore and release runbooks.

Run tracks concurrently against stable contracts; integrate shared bootstrap/authz/tenant/audit/model/API changes serially through reviewed PRs. Never merge a recovery archive wholesale or promote a capability without provenance and tests.

## Governance and release status

- PR #446 (Round441) merged at `ac257519771cfbd1da75ffd11bd389e3526456a8`; all 3 recovery-governance jobs passed.
- GitHub reports `main` unprotected (`protected=false`, protection disabled). The connected integration did not enable branch protection.
- Incomplete recovery/design PRs remain open as evidence; do not merge until provenance and acceptance conditions are met.
- Never commit secret values, credentials, production personal data or live tokens. MAC should hold references/metadata; secret material belongs in the approved vault/provider.
- Production remains **NO-GO** until authenticated runtime, security/privacy acceptance, build reproducibility, tenant isolation, browser E2E, backup/restore and release governance are demonstrated.
