# Round782 — FMP shadow journal recording service CI coverage

**Date:** 29 December 2026  
**Status:** CI coverage correction.

## Finding

The repository contains two transactional shadow-journal service implementations. The dedicated FMP workflow ran the append-service regression suite but omitted the separate recording-service suite, even though that service performs tenant authorization, accounting-period checks, idempotency checks, shadow journal persistence and append-only audit within a shared transaction.

A test suite that exists but is not part of the dedicated workflow can silently regress without the FMP CI gate noticing.

## Change

- Add `server/financeJournalRecordingService.mjs` and its test file to both push and pull-request path filters.
- Run `server/financeJournalRecordingService.test.mjs` in the dedicated FMP policy workflow.
- Keep the existing append-service, payout readiness, period-close, partner package, ledger, agreement and ROI policy suites in the same workflow.
- No application runtime, ledger semantics, payment, payout or live-fund behavior is changed.

## Operational boundary

Both journal services remain shadow-ledger evidence services. Passing these tests does not authorize live accounting postings, payment execution, partner payouts or production financial operations.
