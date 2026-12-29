# Round737 — FMP policy regression CI coverage

**Date:** 29 December 2026  
**Related work:** FMP issue #910; Round736 / PR #1002.

## Change

The recovery-governance security-contract job now runs the following Node test suites on every applicable pull request and main push:
- `server/partnerSupportPackagePolicy.test.mjs`
- `server/partnerSupportContractPolicy.test.mjs`
- `server/financeLedgerPolicy.test.mjs`

This makes the non-return support package, new versioned support contract, and balanced fund-segregated journal policies part of the repository's automated regression gate rather than relying on the existence of test files alone.

## Boundary

This CI wiring validates pure policy contracts only. It does not establish database persistence, route authorization, transactional audit, period close, reconciliation, partner statements, ROI calculations, or payout operations. FMP remains non-operational and real-money activity remains NO-GO.

## Verification

Exact PR-head workflow results are pending for this change. Do not mark this CI increment complete until the recovery-governance workflow passes with the new test step visible in its job log.
