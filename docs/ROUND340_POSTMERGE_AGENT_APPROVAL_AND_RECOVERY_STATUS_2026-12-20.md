# Round340 — post-merge agent approval and recovery status

**Snapshot:** 20 December 2026 (repository activity continued 21 December UTC)  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Release decision:** **PRODUCTION NO-GO**

## Verified changes since Round337

### PR #308 — persisted recovery fence validation

Merged as `a8ba05f2aa09828962b185e8bcaf33d5942ddf12`.

Exact PR-head checks passed:
- Frontend build, TypeScript and contract tests — run #177, `50723600575`.
- Frontend navigation tests — run #108, `50723600589`.
- Recovery governance checks — run #1098, `50723600498`.

Expired leases now fail closed when persisted lease ID or worker identity is missing. Reconciliation rejects malformed prior states and incomplete/mismatched recovery fence identities before releasing a lease.

### PR #309 — persisted approval identity validation

Merged as `eb13cefe3437988b146eb191537fb586370221c7`.

Exact PR-head checks passed:
- Frontend build, TypeScript and contract tests — run #179, `50723905812`.
- Frontend navigation tests — run #109, `50723905814`.
- Recovery governance checks — run #1100, `50723905871`.

Post-merge recovery governance run #1101, `50723965296`, passed.

Worker start now rejects approval records without a valid approval ID and independent approver identity, including corrupted requester self-approval. System-only approval expiry validates persisted approval and approver identity. Regression tests cover missing and corrupted identity fields.

## Autonomous agent lifecycle boundary

The canonical state-machine contracts now cover:
- Request creation with tenant/actor scope, policy decision, risk and idempotency key.
- Independent approval, expiry and denial.
- Kill-switch gating and budget-reservation precondition at worker start.
- Worker leases, renewal and lease-bound completion/failure.
- Cancellation request/worker acknowledgement.
- Expired-lease recovery without assumed process termination or automatic retry.
- Explicit reconciliation after trusted worker-stop confirmation, matching lease/worker fence and outcome.
- Persisted approval and recovery record validation.

These are state-machine contracts with automated tests. They do **not** establish durable distributed execution or a live authenticated autonomous agent.

Remaining runtime work:
1. Durable transactional run, approval, lease and recovery persistence.
2. Trusted scheduler/reaper and non-forgeable system identity.
3. Distributed fencing enforced at every provider/tool side effect.
4. Actual process interruption/inspection and independently verified stop evidence.
5. Durable queues, retries, idempotency and atomic budget accounting.
6. Sandboxed typed tool registry, least-privilege scopes and model/provider adapters.
7. Governed memory and authorized RAG with deletion propagation.
8. Human handoff, redacted observability, alerting and emergency stop.
9. Authenticated API/browser integration tests against disposable infrastructure.

A runtime must independently verify worker termination before supplying `workerStopped: true`, and independently verify durable approval evidence before supplying `approvalVerified: true`.

## Whole ecosystem implementation boundary

The repository includes a React/Vite/TypeScript frontend preview workspace, selected tenant/privacy/security helpers and Mongoose models, plus many domain lifecycle contracts. The full recovered product frontend and complete server bootstrap/routes/services/workers are not yet integrated as one authenticated application. Provider-backed messaging, payments, deployment, agent execution and live MAC/MAD workflows remain unverified.

Global research remains documented in:
- [Round333 global ecosystem research refresh](./ROUND333_GLOBAL_ECOSYSTEM_RESEARCH_REFRESH_2026-12-20.md)
- [Round326 whole ecosystem global research and live audit](./ROUND326_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_AND_LIVE_AUDIT_2026-12-20.md)

The benchmark, jurisdiction matrix and standards mapping are research/planning baselines, not independent competitor audits or legal compliance certification.

## Outstanding P0/P1 delivery

- Complete Round20/Round23/Iteration16 frontend source reconciliation and authenticated integration.
- Recover and checksum missing historical archives/patches; preserve lineage and never overlay incomplete candidates.
- Map all 97 requirements to exact source, tests and appropriate runtime evidence; keep unaccepted until proven.
- Protect `main` and establish required review/check gates before canonical application source integration.
- Implement durable autonomous-agent runtime and Telegram adapter only after secure MAC secret provisioning is available.
- Complete MAC provider-independent deployment registry, vault, environment sync and release/rollback.
- Implement transactional security-sensitive audit/outbox in the reconciled server and test against disposable MongoDB replica-set infrastructure.
- Restore reproducible full-application build and authenticated E2E/staging.

## Acceptance and release decision

All 97 requirement rows remain **UNVERIFIED — NOT ACCEPTED** until their individual evidence is complete. Frontend preview CI is not full-app or live-runtime certification. Production remains **NO-GO** until complete source integration, reproducible build, authenticated API/database/workers, tenant/privacy/security acceptance, provider-backed workflows, staging E2E, backup/restore and rollback evidence pass.

No credentials, secrets or member personal data are included.
