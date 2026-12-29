# Round741 — transactional tenant-scoped FMP shadow journal append

**Date:** 29 December 2026  
**Workstream:** Finance, Monetization & Partnerships; issue #910  
**Status:** Service, model hardening and regression tests added; exact-head CI and database runtime acceptance pending.

## Implementation

Added `server/financeJournalAppendService.mjs`. The service uses the existing `commitTenantMutation` transaction boundary and the canonical `FinanceJournal` model. It:
- Accepts a trusted tenant scope and authenticated actor ID; tenant and actor are not taken from arbitrary journal payload fields.
- Validates a balanced single-currency journal using integer minor units and fund-class segregation.
- Restricts all journal records to `ledgerMode: shadow`; no live posting mode exists.
- Computes a deterministic SHA-256 payload hash using a locale-independent canonical line ordering.
- Performs a tenant-scoped idempotency lookup and returns an existing record only when the payload hash matches; key reuse with different content is rejected.
- Saves the append-only journal in the same MongoDB transaction as the immutable audit event.
- Uses the model's unique tenant/journal and tenant/idempotency indexes as the database-level concurrency guards.
- For reversals, loads the original journal inside the same tenant transaction, validates it, and requires exact opposite debit/credit lines with identical accounts, fund classes, amounts and currency.
- Adds a unique tenant/original-journal reversal index specification so a source journal cannot be reversed twice.

The service produces no notifications and performs no external effects. It does not issue payments, move funds, calculate partner entitlement or create a wallet payout.

## Tests and CI

Added `server/financeJournalAppendService.test.mjs` for:
- Transaction commit and audit coupling.
- Tenant-scoped idempotency replay and conflicting key reuse.
- Canonical line ordering and deterministic payload hashes.
- Exact reversal comparison against an existing tenant-owned journal.
- Missing original, content mismatch, invalid input, unbalanced journal and caller mutation.
- Shadow-only result and absence of outbox side effects.

The recovery-governance workflow now runs this service suite with the FMP policy/reversal tests.

## Runtime and operational gates still required

- Run the schema/index migration against a disposable MongoDB replica set; inspect duplicate journal IDs, idempotency keys and reversal references before applying unique indexes.
- Prove rollback behavior and concurrent same-key requests against MongoDB transactions.
- Verify the actual authenticated route derives `tenantScope` and `actorId` from trusted server context; no route is introduced in this increment.
- Add period-close, account/fund authorization, chart-of-accounts controls and reconciliation.
- Integrate statements and synthetic ROI snapshots through separately authorized services.
- Conduct backup/restore, retention and operational monitoring acceptance.

The model and service are not proof that database indexes have been deployed. The implementation is shadow-ledger-only and not an accounting determination. FMP remains non-operational; financial execution and payouts remain NO-GO.
