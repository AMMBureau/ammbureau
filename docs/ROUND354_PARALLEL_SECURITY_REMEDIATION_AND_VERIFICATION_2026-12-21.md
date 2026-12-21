# Round354 — parallel security remediation and post-merge verification

**Date:** 21 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Audited main commit:** `f445fd460583fb15d5e1e6a01b711f8dbeda6cd1`  
**Release decision:** **PRODUCTION NO-GO**

## 1. Verified changes merged in this remediation sequence

| PR | Merge commit | Workstream | Change | PR-head checks | Post-merge checks |
|---|---|---|---|---:|---:|
| #340 | `db1111caa1707bf96191d19338600a5795ecc190` | MAC | Reject accessor-backed approval and configuration-reference properties without invoking getters | 5/5 passed | 4/4 passed |
| #341 | `9464b84f0ed22f61f602c752ac39d4bcc1c95f5b` | Global research / agent security | Add OWASP AISVS 1.01, NIST AI RMF status and Muzz marketplace capability/disclosure evidence | 3/3 passed | 3/3 passed |
| #342 | `10d2859183b59ff465d792717cc8c41fda13e852` | Autonomous agent | Require persisted and supplied worker lease identifiers for renew, complete, fail and acknowledge-cancel | 5/5 passed | 4/4 passed |
| #343 | `72f3a788c4aea10e94bc1dd98e66b21c08a2f14e` | Global research / market readiness | Add Salams benchmark and regulator/source pointers for Uganda, Nigeria, Kenya, Ghana, South Africa, EU/EEA and UK | 3/3 passed | 3/3 passed |
| #344 | `f445fd460583fb15d5e1e6a01b711f8dbeda6cd1` | Privacy / data rights | Validate safe-integer attempt counters and enforce a positive safe-integer processing ceiling for both initial processing and retry | 5/5 passed | 4/4 passed |

## 2. PR #340 — MAC accessor-property hardening

Files:
- `frontend/src/deploymentProviderContract.mjs`
- `frontend/src/deploymentProviderContract.test.mjs`

Production release approvals must now be explicit own data properties with exact boolean `true`. Accessor-backed approval gates are rejected without executing getters. Configuration-reference maps likewise reject accessor-backed entries without executing getters.

This follows the earlier PR #336 inherited-property hardening. The two fixes address different cases: inherited values and own getters.

**Boundary:** this remains a provider-independent deployment-plan contract. It does not create a vault, deployment registry, provider adapters, environment synchronization or live release execution.

## 3. PR #342 — agent worker lease fencing

Files:
- `frontend/src/agentExecutionLifecycle.mjs`
- `frontend/src/agentExecutionLifecycle.test.mjs`

Renew, complete, fail and acknowledge-cancel now validate both the persisted lease ID and caller-supplied lease ID as non-empty strings before comparing them. This closes a malformed persisted-state case where an absent lease ID and an omitted caller ID could compare equal as `undefined === undefined`.

Regression tests cover all four worker transitions and blank caller IDs.

**Boundary:** durable queue storage, atomic compare-and-swap, database uniqueness, trusted worker identity and live worker execution remain unverified.

## 4. PR #344 — data-rights processing attempt ceiling

Files:
- `frontend/src/dataRightsLifecycle.mjs`
- `frontend/src/dataRightsLifecycle.test.mjs`

The previous PR #338 separated initial processing from retry and fixed a state-transition bypass. Further review found that only retry enforced the attempt ceiling; a corrupted/inconsistent approved request whose attempt count was already at the ceiling could still enter initial processing.

PR #344:
- Requires `maxAttempts` to be a positive safe integer in both initial-processing and retry transitions.
- Applies the same attempt ceiling to both paths.
- Requires persisted attempt counters to be non-negative safe integers.
- Adds tests for zero, negative, fractional, string, NaN and infinite ceilings; attempts already at the ceiling; and unsafe persisted counters.

The first PR-head CI attempt caught a duplicate lexical binding in the JavaScript switch statement. The retry-case binding was corrected to `retryLimit`; the updated exact PR head passed all five checks. All four post-merge checks then passed.

**Boundary:** this is a lifecycle helper, not durable database transactionality or live erasure. API authorization, persistent attempt reservation, transactional audit, worker orchestration, backup propagation and real data deletion still require runtime acceptance.

## 5. Research additions merged

### OWASP AI Security Verification Standard

Round352 records OWASP AISVS 1.01 as a testable AI security verification baseline alongside ASVS. It adds agent-specific acceptance controls for tool allowlists, tenant boundaries, approvals, sandboxing, budgets, prompt injection, retrieval poisoning, monitoring and incident response.

Primary source: https://owasp.github.io/www-project-artificial-intelligence-security-verification-standard-aisvs-docs/

NIST AI RMF remains a voluntary risk-management framework; its current page notes that AI RMF 1.0 is being revised. Draft profiles must not be presented as final standards.

Primary source: https://www.nist.gov/itl/ai-risk-management-framework

### Muzz and Salams

Round352 and Round353 record current first-party marketplace descriptions, including verification, privacy/photo controls, screenshot protection, Wali/chaperone participation, discovery, messaging and paid membership. Marketplace disclosures and scale figures are developer-provided, not independent audits.

### African and international privacy source pointers

The research addenda link regulator and legal sources for Uganda, Nigeria, Kenya, Ghana, South Africa, EU/EEA and UK. These are source pointers, not legal opinions or launch approvals. Country-specific legal, DPIA, transfer, retention, safeguarding and payment assessments remain required.

## 6. Open work and production boundary

The 97 original requirements and 26 workstreams remain authoritative. They are **UNVERIFIED — NOT ACCEPTED** until each requirement has its own source path/hash, tests, appropriate runtime evidence and acceptance record.

Still outstanding:
- Complete frontend and authenticated backend integration.
- Durable agent queues, signed approvals, sandboxing, atomic budgets and real tool adapters.
- MAC secret vault, deployment registry, provider adapters, environment synchronization and release orchestration.
- Durable audit/outbox, database-backed privacy lifecycle and operational erasure/legal-hold execution.
- Complete verification, messaging/media, moderation, billing, refunds and community runtime.
- Reproducible whole-project build, browser E2E, monitoring, backup/restore and disaster recovery.
- Country-specific legal and accessibility acceptance.
- Exact source archive/patch recovery and Round20/Round23/Iteration16 reconciliation.

Existing incomplete recovery drafts remain drafts; no provenance-mismatched patch was merged.

**Production remains NO-GO.** Passing contract/build/recovery checks on these commits is not live authenticated runtime acceptance.
