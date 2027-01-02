# Round858 — ACC append-only reconciliation persistence

Date: 2027-01-02
Branch: `feat/round858-acc-reconciliation-records`

## Scope

This increment adds a distinct tenant-scoped, append-only reconciliation-decision model and a transaction-backed service. It deliberately does not update or reinterpret the immutable `FmpContributionRecord` intake claim.

## Implemented source

- `server/models/FmpContributionReconciliation.ts`: immutable decision record, tenant-scoped unique reconciliation/idempotency indexes, history index, exact-amount invariant for reconciled decisions, independent actor/reviewer invariant, and guards against update/delete/bulk mutation.
- `server/fmpContributionReconciliationService.mjs`: strict input/dependency snapshots; tenant-scoped, bounded contribution and idempotency reads; exact source/currency/amount comparison; independent reviewer authorization; evidence-reference verification bound to version and SHA-256 digest; append-only decision insert and transactional audit via `commitTenantMutation`; replay/conflict handling.

## Security and integrity boundaries

- Actor and reviewer must be distinct. Reviewer authorization is delegated to a server-injected policy dependency; it must derive authority from authenticated server context and tenant-scoped persisted governance data.
- Evidence verification is delegated to a server-injected verifier. The service requires an exact evidence reference, version and SHA-256 digest and passes contribution, source, currency and observed amount to that verifier. A reference string alone is not proof.
- Reconciled decisions require exact minor-unit equality with the immutable intake record. Currency and source reference must match exactly.
- The original contribution record is never mutated. Corrections, holds, rejection and later reversals require separate append-only decisions.
- Transactional audit is performed through the shared tenant mutation transaction. External effects are not performed.
- No receipt, entitlement, ledger posting, payable instruction, wallet transfer or live-funds acceptance is created.

## Validation still required

This is a source increment, not a complete ACC acceptance claim. Exact-head CI, TypeScript/Mongoose model compilation, focused service/model tests, replica-set transaction tests, cross-tenant negative tests, reviewer authorization tests, evidence verifier integration, concurrency/idempotency race tests, MAD retention registry integration and authenticated route/worker composition remain to be verified. No live provider/bank evidence or real funds are enabled.

## Parallel work remains open

ACC evidence ingestion and evidence-byte retention, provider/bank sandbox verification, partial/mismatch/refund/chargeback/reversal lifecycles, exception queue, authenticated API/events, and independent legal/accounting/security approvals remain outstanding. AROC, AROCC, ADW, CP, frontend recovery and responsiveness, backend runtime composition, MAC/MAD, WordPress/WooCommerce, Developer Platform, privacy and jurisdiction work continue independently.
