# Round774 — FMP readiness policy CI coverage

**Date:** 29 December 2026  
**Status:** CI coverage correction; no financial execution.

## Finding

The dedicated FMP policy workflow did not execute the controlled payout-release and accounting period-close readiness policy test suites. Its push path filter also contained two filenames in a single quoted entry, so the intended independent file matching was not reliable.

## Correction

- Added the payout readiness policy and tests to push and pull-request path filters.
- Added the period-close readiness policy and tests to push and pull-request path filters.
- Added both suites to the workflow's Node test command.
- Split the malformed combined XIRR/model-guard path filter into separate entries.
- Kept the workflow read-only with repository contents permission.

## Boundary

These are pure readiness policies. The workflow does not retrieve authoritative partner/compliance evidence, close accounting periods, sign or queue payouts, debit wallets, or call payment providers. Live FMP execution remains disabled pending authenticated evidence services, transactional controls, legal/accounting review, provider reconciliation and operational acceptance.
