# Round746 — FMP reversal index contract alignment

**Date:** 29 December 2026  
**Workstream:** Finance, Monetization & Partnerships; issue #910  
**Status:** Canonical index-name mismatch corrected and schema declaration added to automated regression coverage.

## Finding

The Round745 canonical index policy named the partial unique reversal index `uniq_finance_journal_tenant_single_reversal`, while the existing Mongoose `FinanceJournal` schema declared the same key and partial filter under `tenant_unique_finance_journal_reversal`. The index semantics matched, but the names differed, weakening the contract's ability to serve as an exact migration/operations reference.

## Change

- Align the policy's canonical name to `tenant_unique_finance_journal_reversal`, matching `server/models/FinanceJournal.ts`.
- Extend `financeJournalModelGuards.test.mjs` to assert the schema declares the tenant-scoped reversal key, exact index name and string-only partial filter.
- Run both the policy specification and schema guard suites in recovery-governance CI.

## Acceptance boundary

This validates source-level alignment. It does not inspect or mutate a live MongoDB database, prove the deployed index exists, check existing duplicate data, or run replica-set concurrency tests. A reviewed migration/preflight and disposable replica-set verification remain required before concurrent finance writes are enabled. FMP remains shadow-only; no live-money posting or payout is enabled.
