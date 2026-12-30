# Round805 — shared tenant transaction commit-failure regression

**Date:** 30 December 2026  
**Status:** Focused shared transaction helper test hardening.

## Change

The shared `commitTenantMutation` test harness already covered failures raised by the domain callback, audit persistence, notification outbox insertion and webhook delivery outbox insertion. It did not independently model a transaction callback that completes successfully followed by a failure reported by the transaction commit boundary.

This round adds that case. The regression asserts that:

- the domain callback and audit insert can complete inside the transaction callback;
- a commit failure rejects the service result rather than returning apparent success;
- the harness does not record a successful commit;
- the transaction abort path is observed; and
- the session is closed in the helper's `finally` path.

## Verification boundary

This is an in-memory contract regression. It does not simulate MongoDB's storage engine, replica-set elections, write concern, transient transaction retries, or ambiguous commit outcomes. A disposable replica-set integration test and authenticated route-level mutation inventory remain required for issue #32.

## Coordination

The shared helper is already included in the FMP policy workflow's push and pull-request path filters and test command. This test therefore runs with that workflow when the branch is proposed. Other domain workflows must continue to include the helper test whenever they directly depend on this shared transaction boundary.

No application runtime, live database, audit sink, payment or payout is enabled by this change. Production remains **NO-GO**.
