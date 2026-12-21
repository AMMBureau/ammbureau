# Round424 — implementation delivery and whole-ecosystem checkpoint

**Date:** 21 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Main at audit:** `5dcdc98cb30f254de82eea3b45c583a839fb9308`  
**Tracked files:** 594  
**Main protection:** disabled (`protected=false`)  
**Release decision:** **NO-GO**

## 1. New implementation merged

### PR #422 — encoded API path separator hardening
- PR: https://github.com/AMMBureau/ammbureau/pull/422
- Merge commit: `62a8192d7dc3b98955f1f8b0b73eb67d626c0735`
- Files: `frontend/src/apiClient.mjs`, `frontend/src/apiClient.test.mjs`
- The same-origin API client now rejects percent-encoded forward slashes, backslashes and null bytes in path segments, including one layer of double-encoded separators, before calling fetch.
- Query-string values remain outside this path-segment restriction.
- Regression test confirms malformed/ambiguous paths are rejected before network access.

**Exact PR-head CI:** four jobs passed:
1. Frontend build: committed-lockfile install, TypeScript/Vite build and frontend contract tests.
2. Tenant isolation/privacy contract tests, tenant model plugin coverage, active-request index preflight and abuse-risk policy.
3. Round118/Round123 recovery artifact integrity.
4. Frontend navigation parser and unit tests.

Run IDs:
- https://github.com/AMMBureau/ammbureau/actions/runs/50840206623
- https://github.com/AMMBureau/ammbureau/actions/runs/50840206571
- https://github.com/AMMBureau/ammbureau/actions/runs/50840206851

These are exact PR-head checks. No post-merge push workflow run was returned by the follow-up query. This frontend transport change is not server-side route authorization or live-runtime acceptance.

## 2. New global research merged

### PR #423 — Round423 research supplement
- PR: https://github.com/AMMBureau/ammbureau/pull/423
- Merge commit: `5dcdc98cb30f254de82eea3b45c583a839fb9308`
- Report: `docs/ROUND423_GLOBAL_ECOSYSTEM_RESEARCH_REGULATORY_UPDATE_2026-12-21.md`
- Adds Muzz and Pure Matrimony vendor-claim benchmarking, Uganda PDPO annual reporting clarification, Kenya ODPC 2026 cross-border transfer guidance, NIST SP 800-63-4 AI/identity implications and OWASP AISVS version discrepancy.
- Documentation-only. The PR had no reported status runs; no CI pass is claimed for it.

## 3. Whole-ecosystem scope

The canonical ecosystem includes:
1. Public site, registration and member onboarding.
2. Authentication, MFA, passkeys and account recovery.
3. Member profiles, consent, privacy and account/data rights.
4. Discovery, compatibility and saved searches.
5. Introductions, Wali/family delegation and meeting coordination.
6. Identity/verification, evidence, appeals and trust.
7. Safety reports, blocks, moderation, enforcement and legal holds.
8. Private messaging, media and notification delivery.
9. Bureau, chapter, community, events and support.
10. Membership, entitlements, billing, invoices and refunds.
11. MAC/MAD, provider-independent deployment, environment sync and demo-data governance.
12. Autonomous agent, approved tools, human approval, memory/RAG governance and Telegram adapter.
13. Tenant platform, API, database, workers, audit/outbox, observability, backup and disaster recovery.
14. Global localization, accessibility, payments, communications and country-specific compliance.

Detailed global competitor, standards and legal research is in:
- `docs/ROUND420_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_IMPLEMENTATION_AUDIT_AND_PARALLEL_DELIVERY_2026-12-21.md`
- `docs/ROUND423_GLOBAL_ECOSYSTEM_RESEARCH_REGULATORY_UPDATE_2026-12-21.md`

## 4. What is implemented — current evidence boundary

### Merged foundations
- React 19/Vite/TypeScript frontend preview workspace with committed frontend lockfile and CI.
- Navigation shell, accessibility behaviors, country catalogue/search and frontend contract tests.
- API transport with same-origin credentials, CSRF token handling for unsafe methods, restricted caller-controlled identity/security headers, strict JSON data serialization and encoded path-separator rejection.
- Account security, session/MFA/recovery lifecycle contracts.
- Member profile, consent, discovery eligibility/privacy, saved-search and blocking contracts.
- Introduction, Wali consent, verification, safety case, data-rights and moderation lifecycle contracts.
- Tenant context/query-safety helpers, tenant-scoped models and active-request uniqueness migration preflight.
- Agent policy/execution contracts: tool allowlists, risk ceilings, tenant binding, idempotency, independent approvals, approval expiry, worker lease/cancellation and kill-switch safeguards.
- Notification preference/outbox, provider webhook inbox, support case, chapter membership/events/directory and invoice/entitlement lifecycle contracts.
- Provider-neutral deployment contracts and MAC/MAD configuration/demo lifecycle foundations.
- Recovery governance, artifact integrity and traceability tests.

### Still partial, candidate-only or not operationally accepted
- Complete authenticated frontend and full server/API/bootstrap/routes/services/workers.
- Round20/Iteration16/Round23 source reconciliation and later security patch integration.
- Durable authenticated agent runtime and full web/admin/Telegram lifecycle.
- MAC deployment registry, secret vault, provider adapters, environment sync, release orchestration and rollback.
- Backend transactional audit/outbox and end-to-end privacy/data-rights enforcement.
- Private messaging/media as live services.
- Live MongoDB tenant-isolation acceptance, authenticated browser E2E, backup/restore and production deployment.
- Full accessibility/localization and jurisdiction-specific launch approval.

**Requirements:** 97/97 remain `UNVERIFIED — NOT ACCEPTED`; 26 workstreams remain subject to evidence-based closure. A contract module or CI test is not proof of a live operational feature.

## 5. Live backlog at checkpoint

Fourteen open issues remain:
- #1 main branch protection (P0)
- #3/#4 demo-data generation, visibility and complete fail-closed cleanup
- #6 reproducible full application install/build
- #30 exact Round72–76 patch replay
- #32 transactional audit/outbox
- #47 97-requirement source/test/acceptance traceability
- #54 Iteration16 concurrency/security reconciliation
- #90 autonomous agent operationalisation
- #91 complete frontend source recovery/integration
- #103 shared Telegram-agent integration
- #110 MAC deployment control plane
- #160 historical payload recovery and hash verification
- #420 backend independent privacy-review enforcement

Five open draft PRs remain evidence/candidate holds: #149, #60, #59, #43 and #37. Do not merge them without exact source provenance, semantic review, passing required checks and safe dependency ordering.

## 6. Parallel work order

**P0 source and release foundation:** #91/#54 semantic reconciliation; #160/#30 exact payload recovery; #6 root dependency graph/build; #47 requirement evidence; #1 branch governance.

**Parallel domain/platform lanes:** #90 agent runtime; #110 MAC control plane; #32 audit/outbox; #3/#4 demo lifecycle; #420 backend privacy independence; #103 Telegram integration; continue frontend modules where API contracts are stable.

Serialize changes that touch the same source files or depend on unresolved application contracts. Use isolated branches and exact-head checks. Do not blind-overlay source archives, fabricate lockfiles, expose credentials or change production settings without verified release approval.

## 7. Release gates

Production remains **NO-GO** until main is protected; authentic full application source is reconciled and integrated; clean install and complete build pass; authenticated API/browser E2E and disposable database tests pass; tenant isolation, audit/outbox, data rights, agent lifecycle, MAC deployment, demo cleanup, backup/restore, accessibility, localization and legal launch gates pass; and all 97 requirements have row-level acceptance evidence.

No production credentials, member data, database records, provider settings or deployment state were changed in these rounds.
