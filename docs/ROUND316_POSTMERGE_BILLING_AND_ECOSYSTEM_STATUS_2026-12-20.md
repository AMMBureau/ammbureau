# Round316 — post-merge billing lifecycle and current ecosystem status

**Date:** 20 December 2026  
**Canonical merge:** PR #259, merge commit `8274b0e7f6c215d58988ecbca69c4e5feb827341`  
**Release posture:** **NO-GO** — a pure invoice lifecycle contract is not a payment service or production acceptance.

## 1. Verified repository change

Subsequent mainline additions:
- PR #265 merged at `8f09c828f98bb111cce94577b12e8e59d84aca99`: member profile draft/review/publication/visibility/pause/resume/safety-hide/archive contract.
- PR #266 merged at `b53037b366d689a0bc5d746ce369b6539892a47f`: discovery eligibility policy covering tenant boundary, mutual consent, age eligibility/verification, country availability, blocks, safety holds, visibility and active introductions.
- Both PR-head suites passed; post-merge frontend build/test run #50679228248 and recovery-governance run #50679228167 passed for PR #266's main commit.



PR #259 adds:
- `frontend/src/invoiceReconciliationLifecycle.mjs`: invoice issue, verified payment capture, partial/full refunds, disputes, overdue state and void transitions.
- `frontend/src/invoiceReconciliationLifecycle.test.mjs`: regression tests for reconciliation, provider verification, idempotency, amount/currency guards, disputes, overdue state and audit references.

Review found the overdue fixture invoked a system-only transition with a billing-admin actor. The fixture was corrected to supply the system actor explicitly. The final PR head was `223db18d745ddccf92377deeee9a3fb2e81586a0`; all three PR-head workflows passed:
- Frontend navigation tests.
- Frontend build and test suite.
- Recovery governance checks, including tenant/privacy contracts, recovery documentation invariants and Round118/Round123 artifact integrity.

The PR was squash-merged as commit `8274b0e7f6c215d58988ecbca69c4e5feb827341`.

Post-merge verification is complete:
- Frontend build/test run #50678800126 — **success**.
- Recovery-governance run #50678800204 — **success** (tenant isolation/privacy, recovery documentation invariants, Round118/Round123 artifact integrity).

This confirms the merged helper passes the current frontend/contract and recovery workflow scope. It does not establish a live payment provider, authenticated finance API or production settlement.

## 2. Scope and implementation boundary

The invoice helper is a pure domain contract. It does not:
- Execute card, bank or wallet charges/refunds.
- Verify provider webhook signatures or retain a durable provider inbox.
- Perform tax calculation, accounting journal posting or financial settlement.
- Enforce authenticated tenant/finance authorization in a live API.
- Persist invoice transitions transactionally or deliver receipts.
- Replace reconciliation, refund operations, disputes handling or finance controls.

These remain server-side integration requirements. Never treat a helper-level `providerVerified` flag as cryptographic verification; only a trusted server adapter may set it after raw-body signature verification, provider/account binding and durable idempotency checks.

## 3. Current ecosystem status

The canonical repository contains an expanding frontend preview workspace, selected tenant/privacy server foundations, domain lifecycle contracts and recovery/governance CI. Recent contract work covers support, membership entitlements, chapter membership/events, private messaging/media, verification/appeals, introductions, consent, notification outbox, tenant lifecycle, autonomous-agent execution policy and run lifecycle, provider webhook inbox, MAC deployment planning, and now invoice reconciliation.

The key distinction remains:
- **Implemented:** source and focused tests exist in canonical main.
- **CI-verified:** specified checks passed for the exact PR head.
- **Not yet operational:** authenticated routes, durable persistence/transactions, provider side effects, complete user journeys and live staging evidence are not established by those contracts.

The complete recovered product source is still not integrated as one coherent application. The preview frontend is not the full product frontend; selected server models/helpers are not a complete API/bootstrap/worker runtime. Main branch protection remains an administrator action.

## 3A. Round317–318 member profile and discovery contracts

Two additional parallel workstreams merged after PR #259:
- PR #265 adds a reviewed member profile lifecycle contract, including controlled field updates, verification/consent gates, reviewer separation, visibility modes, pause/resume, safety hide and archive. Merge commit: `8f09c828f98bb111cce94577b12e8e59d84aca99`.
- PR #266 adds a fail-closed discovery eligibility policy for profile state/visibility, tenant scope, both participants' consent, age eligibility/verification, country availability, blocks, safety holds, chapter visibility and existing introduction state. Merge commit: `b53037b366d689a0bc5d746ce369b6539892a47f`.

Both PR-head build, navigation and recovery checks passed. Post-merge build/test and recovery-governance checks passed for the observed merge commits. The profile helper stores changed field identifiers rather than profile values; the discovery policy requires trusted server-derived facts and does not infer sensitive traits. Authenticated profile APIs, persistent consent, secure media, database discovery queries and runtime acceptance remain outstanding.

## 4. Global research baselines to apply during integration

Use the maintained research baseline in [Round290](./ROUND290_GLOBAL_ECOSYSTEM_RESEARCH_AND_IMPLEMENTATION_AUDIT_2026-12-20.md) and [Round315](./ROUND315_GLOBAL_ECOSYSTEM_RESEARCH_AND_PARALLEL_REMEDIATION_2026-12-20.md). Current external baselines include:
- OWASP ASVS 5.0 for verifiable web application security controls.
- OWASP API Security Top 10 for object/function/property authorization, authentication and resource-consumption risks.
- WCAG 2.2 for accessibility across desktop and mobile.
- GDPR and applicable national African privacy laws for sensitive member data, lawful basis, minimization, retention, rights and international transfers.
- NIST AI RMF and Generative AI Profile for governance, oversight, monitoring, appeal/override, incident response and recovery. Monitor NIST's December 2026 draft framework update; do not treat a draft as a final replacement.

Research is a design input, not a legal opinion or evidence that AMMB complies.

## 5. Parallel execution priorities

1. **Source recovery/integration:** preserve archive hashes; reconcile Round20/Round23/Iteration16 and later security changes path-by-path; recover missing Round68, Round72–76, Round129–131 and Round161–163 payloads; resolve Round221 identity mismatch.
2. **Integrated application:** recover authentic root manifest/lockfile, complete frontend source, API bootstrap, route/service/worker graph and migrations; prove clean install and reproducible build.
3. **Core member lifecycle:** authenticate registration, profiles, discovery, introductions, Wali/family, verification, messaging and notifications through tenant-scoped APIs.
4. **Trust/privacy runtime:** transactional audit/outbox, evidence custody, moderation/appeals, consent, erasure execution, retention and legal holds.
5. **Organization and commerce:** durable tenant/chapter/membership/event workflows, billing provider adapters, invoice/refund operations, support and finance reconciliation.
6. **MAC/MAD:** vault, provider adapters, environment synchronization, deployment registry, approvals, releases, backup/restore and rollback.
7. **Autonomous agent:** authenticated identity, signed approvals, policy-enforced sandboxed tool execution, atomic budgets/idempotency, durable audit, monitoring, kill switch and recovery.
8. **Global readiness:** country-by-country legal review, localisation/Arabic RTL, WCAG 2.2 acceptance, monitoring, incident response and staging release gates.

Each workstream may progress in parallel only where source/API contracts and shared security boundaries are explicit. Do not duplicate competing implementations or merge stale branches without rebasing and re-verifying.

## 6. Release gate

Production remains **NO-GO** until the complete application is reproducibly built, integrated APIs and workers are authenticated and tenant-isolated, privacy/security/browser acceptance passes, external providers are verified, backup/restore and rollback are tested, and the complete lifecycle is demonstrated in authenticated staging. Never commit secrets, production credentials or member personal data.
