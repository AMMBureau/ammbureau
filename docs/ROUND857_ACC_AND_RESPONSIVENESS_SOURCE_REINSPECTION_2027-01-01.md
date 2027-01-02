# Round857 — ACC and Frontend Responsiveness Source Reinspection

**Date:** 2027-01-01  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Branch:** `docs/round857-acc-and-responsiveness-audit`  
**Status:** Source-contract review and backlog refinement; not a runtime acceptance report.

## 1. Scope and evidence

This round re-inspected the canonical-main source contracts for:

- `server/fmpContributionIntakeRecordingService.mjs`
- `server/models/FmpContributionRecord.ts`
- `server/fmpContributionIntakePolicy.mjs`
- `server/tenantMutationTransaction.mjs`
- `frontend/src/apiClient.mjs`

It also reconciled the current status of issues #1155–#1160, #91, #6 and #54. This is a focused reinspection, not a claim that every ecosystem document has received human semantic review. The automated whole-corpus scan and the focused semantic batches documented in earlier rounds remain distinct evidence classes.

## 2. ACC — verified source boundary

### 2.1 Immutable intake recording

The intake service:

- normalizes tenant scope and uses the shared tenant mutation transaction;
- validates and hashes a canonical intake snapshot;
- uses tenant-scoped contribution/idempotency lookup with a 10-second MongoDB query execution limit;
- returns an identical prior record for exact replay and rejects a conflicting idempotency/contribution/payload combination;
- inserts an immutable contribution claim and transactional audit metadata.

The Mongoose model applies tenant isolation, tenant-scoped unique indexes, immutable fields and append-only mutation guards. Its MAD cleanup disposition is `retain-governance`, because these records are financial governance evidence.

### 2.2 Critical distinction

An intake claim and its opaque evidence references are not proof that money or an asset was received. The inspected service explicitly returns false for evidence and reconciliation verification and does not issue receipts, entitlements, ledger postings or payout instructions.

The intake service accepts only `proposed`, `evidence_pending` and `received_unreconciled`. It must not be changed to accept `reconciled` as an intake status: the existing contribution record is an immutable claim, not a mutable reconciliation state.

### 2.3 Reconciliation policy is not a persisted lifecycle

The policy module contains pure validators for reconciliation and reversal decisions. The reconciliation validator requires a different recording and reconciling actor, an unreconciled contribution status, matching currency and exact expected/observed minor-unit amounts, plus statement evidence reference. The reversal validator requires a reconciled original, independent actors, evidence and a reversal amount no greater than the original.

These validators do not, by themselves, establish:

- a durable evidence registry or verification of evidence bytes, hashes, provenance, access controls or retention;
- an append-only persisted reconciliation/reversal decision linked to the immutable intake record;
- provider/bank sandbox verification or final-settlement matching;
- an authenticated route, role/legal-entity authorization or operational exception queue;
- full partial receipt, mismatch, refund, chargeback, reversal and duplicate-event lifecycle handling.

**Next safe implementation slice:** add a distinct tenant-scoped, append-only reconciliation decision model/service. Bind the decision to the exact immutable contribution record, evidence object version and cryptographic digest; require independent reviewer identity; enforce exact currency/amount/source matching; persist decision and audit/outbox atomically; and provide idempotent replay/conflict behavior. Preserve the intake record unchanged. Add explicit MAD retention classification and tenant/query-safety coverage before merge. Provider/bank adapters remain sandbox-only until independently approved.

## 3. Frontend and backend responsiveness boundary

### 3.1 Browser transport

The inspected `frontend/src/apiClient.mjs` defines a 15-second default request deadline and a maximum configurable deadline of 120 seconds. It uses AbortController cancellation and a timeout race that covers both fetch resolution and JSON body consumption. It validates same-origin API paths, request data and controlled headers.

This bounds the browser client's wait and attempts to abort transport. It does **not** prove that server-side work, database transactions, workers or external effects have stopped. Mutating operations still require server-side idempotency and safe reconciliation after disconnects.

### 3.2 Backend transaction boundary

The shared tenant mutation transaction sets `maxCommitTimeMS: 10_000` for the server-side commit command. Its own comments correctly distinguish this from callback operations and driver retry/uncertain-commit reconciliation. Existing selected query `maxTimeMS` bounds likewise cover query execution only.

The following still require end-to-end instrumentation and operation-specific bounds:

- connection-pool acquisition and selection;
- DNS/TLS/network and database round trips;
- full transaction callback and uncertain-commit reconciliation;
- external authorization/policy callbacks;
- worker queue delay, backpressure and retry budgets;
- serialization, streaming and response delivery;
- p50/p95/p99 latency, timeout/error rates and saturation under load.

Do not use a superficial Promise.race to claim that an uncancellable transaction has stopped. Use cooperative cancellation where supported, bounded operations, idempotency and durable reconciliation.

### 3.3 Frontend acceptance

Previously merged source/CI contracts cover narrow viewport shrink/wrap/media sizing, safe-area insets, minimum touch targets, reduced motion and navigation focus/scroll-lock behavior. These are useful regressions but are not rendered-device acceptance.

Still required: browser E2E from 320px to ultrawide; landscape and notched iOS/Android; zoom/reflow; keyboard and screen-reader journeys; slow/offline network; authenticated workflows; and cross-browser/device acceptance. The preview/navigation shell must not be represented as the fully integrated authenticated member application.

## 4. Parallel programme status

The following issues remain open and must proceed as connected workstreams rather than a serial single-module programme:

- #1156 CP publication, approval and acceptance lifecycle;
- #1157 ACC evidence verification and reconciliation;
- #1158 AROC agreement-backed entitlement engine;
- #1159 AROCC exact entitlement and immutable payable instructions;
- #1160 ADW wallet disbursement and settlement lifecycle;
- #1155 end-to-end FMP integration and acceptance;
- #91 authenticated frontend recovery and operationalisation;
- #6 reproducible dependency installation and production build;
- #54 Round20/Iteration16 concurrency and security reconciliation.

The FMP dependency order remains: approved package and agreement evidence → verified funding/revenue evidence → independent reconciliation → eligible contract-backed calculation → immutable payable instruction → separately authorized settlement. Downstream modules must consume verified upstream records, not infer verification from an intake claim or synthetic snapshot.

## 5. Acceptance and release controls

This round does not change the existing production NO-GO boundary. No real contribution acceptance, investment solicitation, live ROI entitlement, ledger recognition or payout is enabled by these findings.

Before a financial workflow is promoted, require authenticated tenant/legal-entity authorization, persistent evidence integrity, independent approvals, append-only audit/outbox, MongoDB replica-set/index/concurrency tests, sandbox provider reconciliation, mismatch/reversal coverage, jurisdictional legal/compliance review, monitoring, recovery and operational sign-off.

For responsiveness, require real-browser and backend load evidence with end-to-end latency distributions and bounded failure/recovery behavior. A client timeout, MongoDB `maxTimeMS`, or commit deadline is not sufficient by itself.

## 6. Audit completeness statement

Round857 is a focused source and issue-status reinspection. It does not claim that all ecosystem documentation has been semantically reviewed or that all frontend/backend issues are fixed. Continue the recursive automated corpus scan, focused human semantic review batches, module implementation, exact-head CI and post-merge verification. Update the implementation-status authority and catalogue whenever a code increment changes verified status.
