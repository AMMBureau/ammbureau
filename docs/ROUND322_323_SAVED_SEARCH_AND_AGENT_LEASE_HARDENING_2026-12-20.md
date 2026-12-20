# Round322–323 — saved search and autonomous-agent lease hardening

**Date:** 20 December 2026  
**Canonical baseline:** `main` at `1cc2549be5aeb50c0f847a8fc38d9c41fe2bd447`  
**Release posture:** **NO-GO** — pure lifecycle contracts do not establish live discovery or agent services.

## 1. Verified merged work

| PR | Merge commit | Module | Contract delivered |
|---|---|---|---|
| #273 | `9bdcfdd02e41e7482b369bd2f391ca21063683c6` | Saved searches | Private saved-search create/update/pause/resume/delete with active-member, discovery-consent, quota, version and filter validation |
| #281 | `1cc2549be5aeb50c0f847a8fc38d9c41fe2bd447` | Agent lease hardening | Reject expired worker-lease failure transitions, matching the existing completion guard |

## 2. Saved-search lifecycle — PR #273

Files:
- `frontend/src/savedSearchLifecycle.mjs`
- `frontend/src/savedSearchLifecycle.test.mjs`

Implemented contract:
- Private saved-search creation for an active member with discovery consent.
- Quota and idempotency gates.
- Versioned updates, pause, consent-gated resume and soft deletion.
- Strict allowlist for country/region, age range, languages, marital status, education and occupation filters.
- Country-code, language-code and age-range validation.
- Rejection of unknown/unapproved filter dimensions, including sensitive attributes.
- Tenant/owner scope and audit references.

PR-head checks passed:
- Frontend build/test #50679723620.
- Recovery governance #50679723594.
- Frontend navigation #50679723560.

Post-merge checks passed on #273 main commit:
- Frontend build/test #50679873149.
- Recovery governance #50679873184.

The helper does not persist searches, execute queries, rank candidates, schedule alerts or enforce quota concurrency. Those require authenticated server APIs, durable storage and workers.

## 3. Autonomous-agent worker lease hardening — PR #281

The agent run lifecycle previously checked worker identity and lease ID before accepting a failure transition but did not reject an expired lease. PR #281 aligned failure handling with completion handling by requiring the lease to remain unexpired, and added regression coverage.

PR-head checks passed:
- Frontend navigation #50680271500.
- Frontend build/test #50680271488.
- Recovery governance #50680271481.

Post-merge recovery governance passed on main commit #1cc2549. Post-merge frontend build/test #50680341997 also passed.

This closes a stale-worker state mutation gap in the pure lifecycle helper. It does not provide durable distributed locks, lease compare-and-swap, renewal, queue orchestration, sandboxed tool execution or production agent runtime.


## 4. Malformed worker lease expiry hardening — PR #283

PR #281 closed the expired-lease failure gap. A follow-up review found that malformed expiry values parse to `NaN`; a comparison of `NaN <= now` is false and therefore does not fail closed.

PR #283 updates both worker `complete` and `fail` transitions to require a finite, parseable expiry strictly later than the current transition time, in addition to matching worker and lease IDs. Regression tests cover malformed expiry for both terminal transitions.

PR-head checks passed:
- Frontend build/tests #50680418254.
- Frontend navigation #50680418258.
- Recovery governance #50680418276.

PR #283 merged at `5191742f33dac44b569b0675e3c991521629c048`. Post-merge frontend build/test #50680501467 and recovery governance #50680501306 passed.

This remains a pure state-machine guard. Durable distributed leases, fencing tokens, atomic renewal, sandboxed execution and production worker orchestration remain outstanding.

## 5. Current whole-ecosystem context

The latest global architecture, competitor research, privacy/jurisdiction baselines, OWASP security, WCAG accessibility, NIST AI governance, current module inventory and release blockers are recorded in [Round321 — Global Ecosystem Research and Live Implementation Audit](./ROUND321_GLOBAL_ECOSYSTEM_RESEARCH_AND_LIVE_IMPLEMENTATION_AUDIT_2026-12-20.md).

Recent member-journey contracts include profile review/publication (#265), tenant/consent/age/country/block/safety-aware discovery (#266), member blocking (#271), notification preferences (#272), saved searches (#273), verification/appeals (#251), messaging/media (#248/#256), introductions/Wali/family (#233/#239/#241) and support/safety workflows (#244/#235).

The agent foundation includes policy guardrails and separation of duties (#236/#237), execution state lifecycle (#253), and expired-lease failure hardening (#281). It is not yet a live authenticated multi-dimensional autonomous agent.

## 5. Remaining integration priorities

1. Integrate saved-search CRUD/query execution into authenticated tenant-scoped discovery APIs; test consent revocation races and quota concurrency.
2. Enforce blocks in every discovery, introduction, message, media, search and notification path.
3. Connect notification preferences to durable outbox delivery, channel opt-outs, quiet hours and legal notices.
4. Integrate agent runs with authenticated identity, signed approvals, sandboxed tools, atomic budgets, durable leases/queues, idempotency, audit and emergency stop.
5. Recover/reconcile complete frontend/backend source and restore the authentic root package manifest, lockfile and server bootstrap.
6. Verify MongoDB transactions, cross-tenant negative tests, browser E2E, CSRF/CSP/proxy controls, MFA/session revocation and erasure.
7. Complete MAC/MAD vault/provider adapters, deployment registry, environment sync, backup/restore and rollback.
8. Complete accessibility/localisation, Arabic RTL, jurisdiction review and authenticated staging acceptance.

## 6. Production posture

Production remains **NO-GO**. Main branch protection remains disabled and requires repository administrator action. No secrets or member personal data are committed. Green frontend/contract CI proves only the tested workspace and pure lifecycle contracts—not live authenticated search, agent execution, payment, notification or deployment services.
