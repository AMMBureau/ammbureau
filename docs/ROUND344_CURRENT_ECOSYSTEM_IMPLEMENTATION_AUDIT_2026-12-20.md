# Round344 — current ecosystem implementation and delivery audit

**Audit date:** 20 December 2026 (repository workflow timestamps are UTC and may fall on 21 December)  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Audited canonical main commit:** `01808f5a091000fce8d418ef670705274ebd1be8`  
**Release decision:** **NO-GO**  
**Evidence rule:** source contracts, isolated CI, integrated application behavior and live authenticated production are distinct acceptance levels.

## 1. Executive summary

Canonical `main` contains a growing frontend preview workspace, selected lifecycle contracts, selected Mongoose models and tenant/privacy helpers, recovery evidence and extensive research/governance documentation. It does **not** yet contain a complete integrated product application with a root dependency manifest, server bootstrap, authenticated API routes, durable worker runtime and verified live deployment.

The isolated frontend workspace has its own `package.json`, committed `package-lock.json`, TypeScript/Vite configuration, build workflow and contract tests. Its README explicitly describes the UI as a preview shell. Its account/tenant/role controls are not authentication or authorization, and its member/chapter services are not connected.

The Round343 post-merge recovery-governance workflow completed successfully:
- Run: https://github.com/AMMBureau/ammbureau/actions/runs/50724707221
- Commit: `01808f5a091000fce8d418ef670705274ebd1be8`
- Result: success for tenant isolation/privacy contract tests, Round118/Round123 recovery artifact integrity and recovery documentation invariants.

This is governance/contract CI evidence only. It does not establish a complete application build or live runtime.

## 2. Canonical repository structure observed

The recursive Git tree for the audited `main` commit contained 563 entries and these top-level entries:
- `.github/`
- `.gitignore`
- `README.md`
- `RECOVERY_STATUS.md`
- `docs/`
- `frontend/`
- `recovery/`
- `scripts/`
- `server/`

No root `package.json` or root lockfile was present in that tree.

### Frontend workspace

Present:
- `frontend/src/App.tsx`, `main.tsx`, styles and Vite configuration.
- `frontend/package.json` and `frontend/package-lock.json`.
- Lifecycle contracts and focused tests for account security, agent execution/policy, chapters/events, data rights, deployment-provider contracts, discovery, introductions, invoices, member blocking/consent/media/profile, membership, notifications, private messaging, provider webhooks, safety cases, saved searches, support, tenants/staff, verification and Wali consent.
- Navigation and accessibility contract tests.

The application shell expressly labels itself preview-only. Country preference controls are not connected to live member profiles or discovery. The shell's role selector is a preview label and cannot be treated as authorization. The README says the final merged frontend workflow passed its build steps and 10/10 frontend tests; this remains isolated-workspace evidence only.

### Server foundations

Present selected files include:
- `server/tenantContext.ts`
- `server/tenantQuerySafety.mjs` and declarations
- `server/memberPrivacy.mjs` and declarations
- `server/activeRequestIndexPreflight.mjs`
- Mongoose models for accounts, appointments, audit logs, auth tokens, blocks, chapters, consent, data-rights requests, erasure plans/holds/receipts, events, introductions, mahr agreements, members, moderation cases/evidence/appeals, nikah checklists, notification outbox/preferences, reports, saved searches, tenants, verification and Wali relationships.

These are selected foundations, not proof of a complete Express/API bootstrap, route authorization, services, migrations, queues or production worker process.

## 3. Implemented foundations versus operational acceptance

| Domain | Source-level foundation present | Remaining acceptance work |
|---|---|---|
| Frontend shell | React/Vite/TypeScript preview navigation and accessibility foundations | Reconcile complete recovered Round23/Iteration16 UI; authenticated API-backed screens; browser E2E |
| Authentication/security | MFA/session/security lifecycle contracts and selected models | Integrated auth routes, credential/session implementation, MFA delivery/QR, passkeys, step-up and runtime tests |
| Member/profile/consent | Profile lifecycle, consent ledger and privacy helpers | Persistent APIs, field-level policy enforcement, secure media and member E2E |
| Discovery | Country catalogue, eligibility/preferences and saved-search contracts | Complete filters, pagination, live API, authorization and abuse/load tests |
| Introductions/Wali | Introduction and Wali consent lifecycle contracts | Authenticated workflows, notifications, expiry, family relationship verification and end-to-end tests |
| Verification | Verification case and appeal lifecycle contracts | Identity provider/manual reviewer runtime, evidence custody, notifications and audit |
| Safety/moderation/support | Blocking, safety case, support and moderation models/contracts | Staff workspace, evidence storage, escalation, appeals, retention and operational playbooks |
| Chapters/events/services | Chapter membership, event attendance and service directory lifecycle foundations | Tenant/chapter APIs, publishing, event payment/attendance and staff permissions |
| Messaging/media/notifications | Private messaging/media lifecycle and notification outbox/preference contracts | Secure delivery provider, scanning, storage, retries, block enforcement and live inbox |
| Billing | Membership entitlement, invoice/refund and webhook foundations | Payment provider, verified webhook signatures, idempotent ledger and reconciliation |
| Tenant platform | Tenant lifecycle, context and query-safety foundations | Full route coverage, DB integration, negative isolation tests, migrations, backup/restore and tenant offboarding |
| Audit/data rights | Audit models, data-rights/erasure contracts and privacy helper | Transactional append-only audit/outbox, export/erasure executor, legal holds and proof receipts |
| MAC/MAD | Deployment-provider contract/planning foundations and admin navigation | Secret vault, registry, provider adapters, environment sync, release/rollback and demo-data lifecycle |
| Autonomous agent | Policy and execution state-machine contracts, approval/cancellation/lease/recovery guards | Durable scheduler/queue, transactional persistence, distributed fencing, process termination, sandboxed tools, budgets, human handoff, monitoring and kill switch |
| Telegram | Tracked integration workstream | Authenticated webhook, signature/secret validation, tenant binding, shared agent policy and abuse/rate controls |
| Global readiness | Research and jurisdiction/standards matrix | Country dossiers, local legal review, accessibility/localization/RTL and operational sign-off |

## 4. Open pull requests — current disposition

The five open pull requests observed at audit time remain drafts:
- [#149 Round221 Express CSRF middleware tests](https://github.com/AMMBureau/ammbureau/pull/149) — **do not merge**: fetched PR-head artifact blob SHA `8457dd6245cc83f4dc0ba41081559fdc237c2e85` does not match the reported corrected/replay-tested artifact. Replace only with a verified exact artifact, fetch back, hash-check and replay on the exact Round23 parent.
- [#60 Round131 audit-integrity lineage](https://github.com/AMMBureau/ammbureau/pull/60) — evidence/reconciliation only; verify exact source lineage and payload completeness before promotion.
- [#59 Round130 durable audit-intent candidate](https://github.com/AMMBureau/ammbureau/pull/59) — explicitly partial evidence; not a complete durable audit implementation.
- [#43 Round29 partial source evidence](https://github.com/AMMBureau/ammbureau/pull/43) — explicitly incomplete; do not merge as full source recovery.
- [#37 transactional audit outbox candidate](https://github.com/AMMBureau/ammbureau/pull/37) — design/candidate; requires full transactional implementation, integration and failure-mode tests.

No draft should be merged merely to reduce the open-PR count.

## 5. Historical recovery and source integration blockers

Continue exact, sequential reconciliation:
1. Round20 / Round23 / Iteration16 — P0 canonical frontend/application recovery and security/concurrency reconciliation.
2. Round68 — missing 322-file archive; recorded SHA-256 `6c8f5c590530de712af8a65976239d2bee12c3a19946a701eb2e8a0961774ad4`.
3. Round72–76 — missing/partial payloads; exact parent and sequential replay required.
4. Round129–131 — audit-integrity lineage and payload recovery.
5. Round161–163 — frontend candidate lineage and component reconciliation.
6. Round221 — CSRF patch identity mismatch in PR #149.
7. Round30 — hashes/parent identities exist but source archives remain unavailable.

Never fabricate missing archives, reconstruct source from report prose, or bulk-merge historical PRs without exact provenance, hashes, parents, replay and file-by-file review.

## 6. Parallel execution plan

Keep the workstreams moving in parallel, with shared gates and explicit dependencies:

- **Track A — recovery/frontend:** Round23/Iteration16 reconciliation, missing archive retrieval, frontend route/component mapping, accessibility and authenticated browser journeys.
- **Track B — application runtime:** root manifest/lockfile provenance, server bootstrap, route/service layer, database connection/migrations, queues and disposable integration environment.
- **Track C — tenant/security/privacy:** server-derived identity and tenant scope, route-level authorization, CSRF/CSP/session controls, audit/outbox transactions, export/erasure and backup/restore.
- **Track D — autonomous agent:** durable state store, scheduler/reaper, authenticated system actor, distributed fencing, worker interruption/reconciliation, sandbox/tool registry, atomic budgets/idempotency, governed retrieval, handoff, telemetry and emergency stop.
- **Track E — MAC/MAD and providers:** provider-independent registry and secret references first; adapters and environment sync for Vercel, Namecheap, Bluehost and future providers; staged releases and rollback; demo-data lifecycle.
- **Track F — product operations:** verification, safety/moderation, chapters/events, communications, billing and Telegram integration, each with provider-backed tests.
- **Track G — global readiness:** WCAG 2.2 AA, localization/Arabic RTL, jurisdiction dossiers, legal review and incident/continuity exercises.

Parallel work must not bypass dependency order: source provenance precedes integration; trusted server identity precedes tenant-scoped API acceptance; payment/communication providers require verified credentials and webhooks; deployment adapters require secret-vault and approval controls.

## 7. Repository issues and release gates

Active issue tracking includes:
- [#1 main branch protection](https://github.com/AMMBureau/ammbureau/issues/1) — branch protection was last recorded as disabled; repository administrator action is required because the connected integration cannot configure it.
- [#6 reproducible full build](https://github.com/AMMBureau/ammbureau/issues/6)
- [#32 audit integrity](https://github.com/AMMBureau/ammbureau/issues/32)
- [#47 97-requirement evidence mapping](https://github.com/AMMBureau/ammbureau/issues/47)
- [#54 Iteration16 concurrency/security reconciliation](https://github.com/AMMBureau/ammbureau/issues/54)
- [#90 autonomous agent runtime](https://github.com/AMMBureau/ammbureau/issues/90)
- [#91 complete frontend recovery/integration](https://github.com/AMMBureau/ammbureau/issues/91)
- [#103 Telegram integration](https://github.com/AMMBureau/ammbureau/issues/103)
- [#110 MAC deployment control plane](https://github.com/AMMBureau/ammbureau/issues/110)
- [#160 historical source archive recovery](https://github.com/AMMBureau/ammbureau/issues/160)

The 97-requirement traceability register remains **UNVERIFIED — NOT ACCEPTED** until each requirement has exact source, tests and appropriate runtime evidence. Keep the 26 workstreams mapped to the same evidence model.

Production remains **NO-GO** until complete source integration, reproducible full application build, authenticated API and worker runtime, database/tenant isolation, audit/privacy execution, provider-backed workflows, authenticated E2E, staging, backup/restore and operational security gates pass. Do not place secrets, connection strings or personal member data in repository documentation.

## 8. Next engineering actions

1. Recover and reconcile the exact Round23/Iteration16 source candidate; maintain an auditable per-file mapping and no-loss conflict report.
2. Resolve PR #149 only from the actual corrected artifact and exact replay parent; keep #60/#59/#43/#37 in evidence/design status until their own gates pass.
3. Convert the preview UI to authenticated, API-backed workflows only after the trusted backend contracts and route authorization exist.
4. Implement the server bootstrap and dependency graph from verified source; generate a real lockfile through a successful package resolution, never by fabrication.
5. Advance durable agent runtime and MAC control-plane work independently behind the security and provider-credential gates.
6. Attach test/run evidence to each of the 97 requirements and 26 workstreams; never infer operational acceptance from the existence of a file.

---
This report is a dated repository audit. It does not claim that background work continues after the current session, that all modules are complete, or that AMMB is production-ready.
