# Round779 — FMP shadow journal authorization and period gates

**Date:** 29 December 2026  
**Status:** Authorization and period checks added to the append service; shadow-only operation retained.

## Finding

The repository contained two shadow journal recording paths. The newer recording service required source-specific actor authorization and an open accounting period, but the older append service accepted neither dependency. Its transaction and tenant-scoped idempotency controls did not independently establish that the caller could record the source or that the effective accounting period was open.

## Changes

- Made `authorizeJournalPosting` and `assertPeriodOpen` mandatory dependencies of `appendShadowFinanceJournal`.
- Evaluate both gates inside the tenant mutation transaction before idempotency replay or insertion.
- Pass the authenticated actor, tenant, source type/source ID, currency and effective timestamp to the injected gates.
- Reject unauthorized actors and closed periods before any journal insert.
- Added regression tests for authorization denial, closed periods and missing gate configuration.
- Added the service and test file to both FMP workflow path filters and the CI test command.

## Boundary

This is a shadow-ledger evidence service. It does not post to a live general ledger, calculate or settle partner entitlements, create payment instructions, debit wallets or move funds. Authorization and period-gate implementations remain injected dependencies and must be wired to trusted persisted records by the eventual runtime.
