# Round726 — Transactional shadow finance journal recording

- Status: implementation candidate; CI and accounting acceptance pending.
- Service: `server/financeJournalRecordingService.mjs`
- Tests: `server/financeJournalRecordingService.test.mjs`

This service records balanced, tenant-scoped journal evidence only in explicit `shadow` mode. It validates integer minor-unit double-entry balance independently for every fund class, binds each record to an authorized actor and source, checks that the accounting period is open, hashes the canonical payload, enforces tenant-scoped idempotency and appends audit evidence in the same MongoDB transaction.

The model records an immutable payload hash, effective date and `ledgerMode: shadow`. Reuse of an idempotency key with a different journal payload is rejected. A duplicate with the same canonical payload returns the existing record.

**Hard boundary:** this service does not create live ledger postings, update balances, settle invoices, calculate payable ROI, transfer funds, or create wallet/bank payout instructions. It is not a replacement for finance controls, independent approval, reconciliation, period-close procedures, accounting review, or replica-set concurrency acceptance. The model and service must remain shadow-only until those separate gates are implemented and approved.
