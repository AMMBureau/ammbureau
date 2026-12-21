# Round418 — Whole-Ecosystem Global Research, Implementation Audit and Parallel Remediation

**Date:** 21 December 2026  
**Repository:** AMMBureau/ammbureau  
**Branch:** docs/round418-global-audit-and-parallel-remediation-2026-12-21  
**Release decision:** Production NO-GO  
**Requirement acceptance:** 0 accepted / 97 not yet verified for production acceptance

## 1. Purpose and evidence boundary

This checkpoint consolidates the latest inspectable canonical engineering evidence, public global research and the next parallel work programme. It does not certify production readiness, legal compliance, vendor security, or runtime operation.

Evidence reviewed:
- Round415 engineering checkpoint: https://github.com/AMMBureau/ammbureau/commit/20dea940eba389968bac707b1d0062936fbca7ef
- Round412 global research refresh: https://github.com/AMMBureau/ammbureau/commit/5e22158335bd24ea5356c71786ee1de40a8e0a2d
- Round417 Uganda PDPO / AI security update: https://github.com/AMMBureau/ammbureau/commit/75fdb01b60499b091b956579b44ba02f822cbe52
- Current P0 tracking: issues #47, #54, #90, #91 and #160.
- Current P1 tracking: issues #3, #4, #6, #32, #103 and #110.

Round415 records 609 recursive tree entries, 68 inspected frontend source paths, 26 Mongoose model files, a separate frontend package/lockfile, and no root package.json or root lockfile. The frontend is a preview workspace; selected server foundations are not a complete authenticated application bootstrap, route/service graph or durable worker runtime. Later commits include targeted tenant, agent and MAC validation hardening. These facts must not be conflated with a full application build or live acceptance.

## 2. Global product and market benchmark

### International Muslim marriage platforms
Benchmark first-party product descriptions and user journeys from:
- Muzz: https://muzz.com/us/en/muslim-matrimony/
- Salams: https://www.salams.app/
- Pure Matrimony: https://www.purematrimony.com/
- NikahForever: https://www.nikahforever.com/
- Nikah.com: https://www.nikah.com/
- SingleMuslim: https://www.singlemuslim.com/
- Muslima: https://www.muslima.com/

### Africa and regional watchlist
Continue evidence-based research into Barakameet, MyNikahGuide, NikahNamah, Uganda Muslim Marriage Bureau, Noble Marriage Uganda, Spouse.ng, Linking Hearts, Zawaaj, Soulful Match and Connect Nikah. Verify legal entity, current product availability, geography and feature claims before treating any listing as an active competitor. Do not infer market share, success rates or trustworthiness from marketing material.

### AMMB differentiation
Prioritise a human-accountable marriage-bureau operating model:
- consent-first profile visibility and private media;
- Wali/family participation with scoped authority, verification, expiry and revocation;
- explainable discovery and matching with meaningful human review;
- safeguarding, evidence handling, moderation, appeals and service-level workflows;
- mosque/chapter/community services and regional bureau administration;
- multi-tenant isolation and delegated administration;
- governed AI assistance with explicit approvals and human handoff.

Vendor feature descriptions are claims from vendors, not independent security or outcome assessments.

## 3. Standards and jurisdiction research baseline

Pin exact versions and map controls to tests; alignment is not certification.

- OWASP ASVS 5.0.0 for general application and service security.
- OWASP AISVS 1.01 stable baseline, alongside ASVS, for AI-system controls; verify upstream release status before each audit: https://github.com/OWASP/AISVS/releases
- NIST SP 800-63-4 / 63B-4 for digital identity and authentication: https://csrc.nist.gov/pubs/sp/800/63/B/4/final
- NIST AI Risk Management Framework and Generative AI Profile for AI governance: https://www.nist.gov/itl/ai-risk-management-framework
- WCAG 2.2 AA for member, Wali, staff and admin journeys: https://www.w3.org/TR/WCAG22/
- PCI DSS where AMMB's payment environment is in scope: https://www.pcisecuritystandards.org/

Jurisdiction launch packs must assess Uganda, Kenya, Nigeria, Ghana, South Africa, UK and EU/EEA. For Uganda, use the Data Protection and Privacy Act 2019 and Regulations 2021, and verify PDPO registration, reporting, transfers, data-subject rights and special-data handling with the regulator/counsel. Religious-belief and sexual-life information requires heightened protection. The published 23 November 2026 annual-report deadline has passed; verify AMMB's registration role, applicability and filing receipt directly with PDPO. This repository cannot establish the organisation's filing status.

Primary Uganda sources:
- https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31
- https://pdpo.go.ug/knowledge-center
- https://pdpo.go.ug/

## 4. Implementation truth as of the reviewed evidence

| Domain | Evidence in repository | Remaining boundary |
|---|---|---|
| Frontend | React/Vite preview workspace, navigation/accessibility foundation, country catalogue | Full Round20/Iteration16 product frontend and authenticated API integration |
| Identity | MFA/session/recovery contracts and selected safeguards | Full auth provider, TOTP/passkey integration, durable session runtime and E2E |
| Profiles/discovery | Privacy projection and selected profile/discovery contracts | Authenticated API, persistence, saved searches and complete UI |
| Introductions/Wali | Selected lifecycle and consent contracts | Complete API, role/relationship checks and member/Wali browser flows |
| Verification/safety/moderation | Selected case, blocking, appeal and evidence contracts | Live evidence store, reviewer operations, enforcement and E2E |
| Membership/payments | Entitlement, invoice/refund and webhook contracts | Provider integration, signed webhooks, reconciliation and live payment tests |
| Chapters/events | Event/registration and directory lifecycle contracts | Live service, moderation, tenant authorization and attendance workflows |
| MAC | Provider-neutral deployment planning and capability validation | Persistent registry, vault, provider adapters, environment sync, release orchestration, health/rollback |
| MAD | Tenant lifecycle and policy foundations | Complete control plane, delegated admin and policy enforcement |
| Autonomous agent | Approval, policy, lease, cancellation and lifecycle state-machine safeguards | Durable queue/workers, signed approvals, atomic fencing, sandboxed tools, budget enforcement, provider connections, governed memory/RAG, handoff and authenticated runtime |
| Audit/outbox | Selected contracts and design | Transactional durable audit/outbox, idempotency and crash/retry acceptance |
| Communications | Selected private-message and notification contracts | Production messaging/media delivery, retention, abuse controls and provider operations |
| Infrastructure | Selected tenant/privacy foundations and CI | Root app graph, full API bootstrap, disposable DB runtime, backup/restore and observability |

Labels mean source evidence exists; they do not assert all user journeys are implemented or operational. Record source implementation, unit/contract CI, runtime verification and production approval separately.

## 5. Parallel delivery programme

### P0 — unblock the complete product
1. **Frontend/backend recovery (#91):** create per-archive file manifests; reconcile Round20 + exact Round23 overlay with Iteration16 and later patches path-by-path; map every route/component to API, model, tenant/role policy and test. Keep the preview shell intact until a replacement passes.
2. **Historical payload integrity (#160, #30, #54):** recover exact Round68, Round72–76, Round129–131 and Round161–163 bytes where missing; verify byte size, SHA-256, CRC, parent and sequential replay. Never substitute reports/manifests for payloads.
3. **Root dependency/build (#6):** restore authentic dependency declarations and lockfile from verified source; run clean install, typecheck, full build and tests. Never fabricate a lockfile.
4. **Requirement traceability (#47):** map all 97 requirements to source, provenance, tests, tenant/role permissions, runtime evidence and acceptance owner.
5. **Protect main (#1):** configure rulesets/required checks before full application-source integration.
6. **Autonomous agent (#90):** continue policy/state-machine hardening while separately building durable authenticated runtime and worker execution.

### P1 — proceed concurrently
- **MAC (#110):** provider-neutral deployment registry, secret vault interface, adapters for Vercel/Namecheap/Bluehost, environment synchronization, release approvals, health checks and rollback.
- **Audit/outbox (#32):** transactionally persisted audit intent, idempotent delivery, retry/crash recovery and tenant-scoped evidence.
- **Demo lifecycle (#3/#4):** explicit enable/disable/hide/remove, tenant-owned batch tags, complete generated-record cleanup and fail-closed audit.
- **Telegram (#103):** authenticated webhook, replay protection, vault-backed token, tenant routing and shared agent policy.
- Continue communications/media, notifications, subscriptions/payments, chapters/events, verification, moderation/appeals, privacy erasure, MAD, support and tenant lifecycle.

## 6. Mandatory release gates

Production remains NO-GO until all applicable gates have independent evidence:
1. Provenance-reproducible source reconciliation and coherent full application integration.
2. Clean reproducible root dependency installation, full production build and CI.
3. Authenticated API + disposable MongoDB runtime and browser E2E.
4. Tenant isolation across APIs, models, queues, files, exports, billing and agent tools.
5. Consent, adult eligibility, Wali delegation, privacy rights, erasure and retention verification.
6. Transactional audit/outbox and durable notification/messaging delivery.
7. Agent queue/worker recovery, signed approvals, scoped tools, budget ceilings, sandbox, prompt-injection tests and human handoff.
8. MAC deployment/rollback plus backup/restore rehearsal.
9. Accessibility, localization, country launch/legal review and independent security assessment.

## 7. Immediate repository actions and operating rule

This Round418 report is a documentation and planning update only. It does not claim application code was integrated or a production defect was fixed. Subsequent implementation PRs must be small, provenance-aware, tested at exact PR head, and merged only when required checks pass. Do not merge incomplete recovery-evidence drafts merely because they are technically mergeable.

Never commit secrets, credentials, private member records or production values. Keep the 97-requirement register as the authoritative acceptance ledger and update it after every verified increment.


## 8. Same-turn source archive verification addendum

The following Library artifacts were independently materialized, SHA-256 checked and ZIP-integrity tested during this Round418 execution:

| Candidate | Exact file | SHA-256 | Archive check | Offline suite |
|---|---|---|---|---|
| Round20 | `AMMB_candidate_round20.zip` | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | 244 files; ZIP CRC passed | 244/244 passed |
| Iteration16 | `AMMBureau_iteration16_recovery_2026-11-29.zip` | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | ZIP CRC passed | 126/126 passed |

Both candidates were tested independently. The results are not combined and do not prove the candidates are semantically reconciled or production-buildable. The Round20 candidate build was re-run and remains blocked by TS2688 (missing `vite/client`). Its runtime preflight was re-run: 0/15 checks passed; dependencies, lockfile, Docker/Podman, MongoDB tools and ClamAV are unavailable, and npm registry DNS returned ECONNREFUSED.

A complete Library filename inventory (342 entries) found `ROUND68_VERIFICATION_SUMMARY.md` but did not find the distinct 322-file Round68 tenant-lifecycle archive. It found a Round130 reverse-patch-check note, but no exact Round129–131 or Round161–163 executable patch archive. The 85-archive handoff inventory and summary evidence do not substitute for these exact missing payloads. Keep issues #160, #30 and #54 open; continue path/function-level reconciliation without blind overlays.

The Round23 recovery-candidate patch ZIP and checksum manifests are present, but the distinct full Round23 archive itself was not independently located by filename in this complete Library listing. Do not claim the full Round23 bytes were re-verified in this pass.

These checks establish archive integrity and reproducible offline test results for the two named candidates only. They do not resolve the 114 shared-path Iteration16/Round20 differences, integrate a canonical application, produce a full build, or change the production NO-GO decision.


### Round20 / Iteration16 file-level comparison reproduced

A normalized relative-path and SHA-256 comparison was run over the two extracted archives:
- Round20: 233 source files.
- Iteration16: 163 source files.
- Shared paths: 114; identical hashes: 48; divergent hashes: 66.
- Round20-only paths: 119; Iteration16-only paths: 49.

Divergent security/application-critical paths include `package.json`, `src/App.tsx`, `src/lib/api.ts`, `src/styles.css`, `server/index.ts`, `server/security.mjs`, `server/tenantContext.ts`, `server/authorization.ts`, `server/validation.ts`, `server/models/Account.ts`, `server/models/Member.ts`, `server/models/DataRightsRequest.ts`, `server/models/NotificationOutbox.ts`, `server/models/Report.ts`, `server/models/VerificationCase.ts` and `server/models/WaliRelationship.ts`. These are explicit reconciliation holds: do not choose a whole archive or copy these files without function/contract-level review and later-patch analysis.
