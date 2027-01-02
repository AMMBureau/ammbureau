# Round859 — ACC append-only reconciliation decision recording

**Date:** 2 January 2027  
**Branch:** `feat/acc-append-only-reconciliation-decisions`  
**PR:** [#1183](https://github.com/AMMBureau/ammbureau/pull/1183)  
**Validated source head:** `dbf9921bdf94e309f71400ab634487e74a3c14c3`

## 1. Implemented in this slice

- Added `FmpContributionReconciliationDecision`, a tenant-isolated Mongoose model with immutable decision fields, append-only query/document guards, unique tenant/contribution and tenant/idempotency indexes, exact evidence version and SHA-256 digest, independent intake/reviewer identities, and explicit false flags for receipts, entitlements, ledger posting and payouts.
- Added `recordFmpContributionReconciliation`, a transaction-backed service. It loads only the tenant-scoped `received_unreconciled` intake, requires the statement evidence reference to be linked to that intake, requires an independent reviewer, calls an injected verifier for the exact tenant/reference/version/digest, and compares verified source reference, currency and integer minor-unit amount with the immutable intake.
- The service persists a separate reconciliation decision and audit in the same tenant mutation transaction. It rejects changed-payload idempotency reuse and replays an identical decision without creating a second decision.
- Added regression coverage for exact evidence version/digest/status, source and currency mismatch, reviewer independence, linked evidence, tenant scoping, idempotency conflicts, accessor-backed input rejection and audit-write failure.
- Added the new model to MAD's explicit `retain-governance` inventory. A reconciliation decision is financial audit evidence and must not be deleted by generic demo cleanup.

## 2. Validation evidence

At exact PR head `dbf9921bdf94e309f71400ab634487e74a3c14c3`:
- Tenant query safety: 303 tests passed, zero failed, including the new reconciliation recording service test.
- Frontend build/contract suite: 1,274 tests passed, zero failed; frontend build job completed successfully.
- Recovery documentation invariants, Round118/Round123 artifact integrity, tenant isolation/privacy contract tests and the MAD cleanup-policy job completed successfully.

The same head passed frontend build/contract validation (1,274 tests, zero failures), MAD cleanup inventory validation, recovery documentation invariants, Round118/Round123 artifact integrity, tenant isolation/privacy contracts and documentation integrity. The exact-head corpus scan covered 748 text files, validated all 722 catalogue entries, checked 1,031 local links with zero unresolved links, found zero high-confidence credential patterns, and validated 24 public pages plus four official destinations. These are automated integrity and offline contract checks, not a human semantic/legal review. They do not prove live MongoDB replica-set behavior, provider sandbox evidence verification, API/UI composition, browser end-to-end flows or production operation.

## 3. Explicit integration boundary

The evidence verifier is an injected contract. Its production implementation must retrieve the exact tenant-scoped immutable evidence version, verify stored bytes against SHA-256, validate trusted provider/bank provenance and return normalized source/currency/minor-unit values. The test harness uses a deterministic verifier stub; it is not a provider integration.

The service/model are not yet wired to an authenticated application route, production evidence registry/provider adapter, worker, finance UI or deployment composition root. Concurrent replica-set/idempotency tests, evidence-object failure recovery and provider sandbox verification remain required. Do not mark ACC complete from this slice.

## 4. Financial and release safety

The original intake record is never mutated. This service does not issue a receipt, accept live funds, establish an entitlement, post a ledger entry, create a payable instruction or initiate a payout. The explicit flags remain false. A reconciliation decision is not a bank settlement guarantee or a legal approval.

Production remains **NO-GO** pending complete CP/ACC/AROC/AROCC/ADW integration, verified provider/custody controls, jurisdiction-specific legal/regulatory/tax/accounting review, privacy/security assurance, runtime and recovery tests, and release acceptance.
