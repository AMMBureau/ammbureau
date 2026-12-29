# Round777 — FMP independent payout approval identity regression

**Date:** 29 December 2026  
**Status:** Regression coverage added; no payout execution enabled.

## Control under test

The payout release-readiness policy requires two distinct approval actor identities. The policy correctly counts unique identities rather than the number of entries in the approval list.

## Change

Added regression cases where the same actor identity appears twice and three times. Each case must remain ineligible, report one distinct approver, and retain the independent-dual-approval blocker. The test also asserts that no payment is queued or sent and no wallet is debited.

## Boundary

This confirms identity uniqueness in the pure readiness policy only. The caller must still retrieve authenticated, tenant-bound, role-authorized approval evidence. No payment, wallet, ledger posting or payout execution is introduced.
