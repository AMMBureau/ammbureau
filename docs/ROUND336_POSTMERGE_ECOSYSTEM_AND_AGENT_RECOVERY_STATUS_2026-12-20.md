# Round336 — ecosystem research merge and agent recovery status

**Snapshot:** 20 December 2026  
**Canonical repository:** https://github.com/AMMBureau/ammbureau  
**Release decision:** **PRODUCTION NO-GO**

## Verified repository changes

- PR #303 merged at `f5d9a83290ecc5b4f8ae5f4e295fecc056c212f1`. Round333 research refresh is now canonical: global product benchmark, AMMB differentiation, 15-domain ecosystem map, security/accessibility/AI standards, jurisdiction launch matrix and release gates. The PR-head recovery governance workflow passed.
- PR #304 merged at `0a58056e7032e376913abab9d701cce6b4dded0e`. Agent lifecycle now includes a system-only expired-lease transition to nonterminal `recovery_required`. It preserves the old lease/worker identity and does not assume the old process has stopped or automatically retry. PR-head frontend build/tests, navigation tests and recovery governance all passed.
- PR #305 is open and pending workflow evidence at the time of this report. It adds a system-only explicit reconciliation transition that requires worker-stop confirmation and matching lease fence identity. No tests are claimed as passed until exact PR-head runs are observed.

## Agent lifecycle contract coverage

The source-level state machine now models:
1. Request creation with tenant and actor binding, policy decision and audit reference.
2. Independent approval and expiry.
3. Worker start with explicit kill-switch-off, policy allow, budget reservation, valid lease and verified unexpired approval where required.
4. Lease renewal by the owning worker only.
5. Completion/failure only under the current live lease.
6. Cancellation request for running work and acknowledgement by the owning worker.
7. Expired-lease transition to `recovery_required`, preserving lease identity as a fence.
8. Explicit reconciliation in PR #305: a trusted system actor must confirm the old worker is stopped; an interrupted run resolves to failed and a cancellation-requested run resolves to cancelled. Automatic retries are intentionally not implemented.

These are state-machine contracts, not a durable orchestrator. Production still requires transactional database persistence, durable queue/scheduler/reaper, authenticated system identity, non-forgeable distributed fencing, process termination/inspection, durable audit/outbox, retry/idempotency policy, provider adapters, sandboxed tools, atomic budgets, observability and authenticated end-to-end tests.

## Global research baseline

The canonical Round333 report covers:
- Muslim matrimonial and marriage-first product benchmarks, including Muzz, Salams, Nikah.com, Pure Matrimony, Zauj, NikahForever and regional research targets.
- AMMB differentiation through explicit consent, Wali permissions, bureau accountability, trust and safety.
- OWASP ASVS 5.0.0, OWASP Top 10 2025, API Security Top 10 2023, WCAG 2.2, NIST AI RMF and GenAI Profile.
- Initial privacy launch matrix for EU/EEA, UK, Uganda, Nigeria, Kenya, Ghana and South Africa.
- Country-by-country legal and operational sign-off requirements.

Research is a planning baseline, not a legal opinion, certification or complete global survey. Vendor product claims remain vendor claims.

## Current implementation boundary

The 97-requirement register explicitly marks all 97 as **UNVERIFIED — NOT ACCEPTED** until row-specific source, tests and appropriate runtime evidence exist. The 26 workstreams and seven roadmap phases remain separate counting dimensions. Existing selected source contracts and preview UI do not prove a complete live application.

P0 remains:
- Round20 / Round23 / Iteration16 provenance-aware source reconciliation and missing patch payloads.
- Complete authenticated frontend and backend integration.
- Reproducible dependency installation/build and live API/database/worker runtime.
- Tenant authorization, privacy, audit and erasure acceptance.
- Durable autonomous-agent runtime and safe tool execution.

P1/P2 continue in parallel: communications/media, verification/safety, chapters/events, payments, MAC/MAD, localization/accessibility, analytics and operational recovery.

## Release gate

**Production remains NO-GO.** No live authenticated agent or full ecosystem deployment is claimed. No secrets, credentials or member data are included.
