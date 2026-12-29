# Round745 — FMP single-reversal and uniqueness guard

**Date:** 29 December 2026  
**Workstream:** Finance, Monetization & Partnerships; issue #910  
**Status:** Service-level duplicate-reversal guard and canonical index contract implemented; database migration and concurrency proof remain outstanding.

## Changes

- `appendShadowFinanceJournal` now checks for an existing reversal of the same original journal inside the tenant-scoped transaction before creating another reversal.
- A second reversal request with a different journal ID and idempotency key is rejected with `FMP_JOURNAL_ALREADY_REVERSED`.
- The regression suite verifies the duplicate reversal is rejected without appending a journal or audit event.
- `financeJournalIndexPolicy.mjs` defines tenant-scoped unique indexes for journal IDs and idempotency keys, plus a partial unique index allowing at most one reversal per original journal per tenant.
- Recovery-governance CI now runs the index-policy test suite.

## Concurrency and rollout boundary

The transaction-level lookup is a helpful early rejection, not a concurrency guarantee by itself. The partial unique MongoDB index must be applied by a reviewed migration after checking existing data for duplicate reversals. The current repository change defines and tests the canonical index contract; it does not connect to production MongoDB, run a migration, or prove behavior on a replica set under concurrent requests.

Finance remains shadow-only. No live ledger posting, partner wallet, payout, bank transfer or investment return is enabled. Authenticated finance routes, reconciliation, period close, statements and accounting approval controls remain outstanding.
