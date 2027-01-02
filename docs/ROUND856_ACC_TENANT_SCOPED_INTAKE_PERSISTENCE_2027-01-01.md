# Round856 — ACC tenant-scoped immutable intake persistence

**Date:** 1 January 2027  
**Issue:** #1157 — ACC evidence-backed contribution intake and reconciliation  
**Branch:** `feat/acc-tenant-scoped-intake-recording`

## Scope

Builds on the Round855 pure ACC policy foundation with a tenant-scoped persistence boundary for intake records.

## Implementation

- `server/fmpContributionIntakeRecordingService.mjs` validates the complete input against the Round855 policy, hashes a canonical payload and persists one immutable record through `commitTenantMutation`.
- `server/models/FmpContributionRecord.ts` defines strict immutable fields, tenant isolation, unique tenant/contribution and tenant/idempotency indexes, query indexes and append-only mutation guards.
- Same-tenant retries with identical idempotency key, contribution identity and payload hash return the prior record; key reuse or identity/payload mismatch fails closed.
- The record insert and append-only audit receipt share the tenant transaction.
- MongoDB replay lookup has a 10-second server-side query execution limit.

## Safety boundary

This service records an intake claim and opaque evidence references. It does not authenticate a bank/provider event or inspect evidence bytes. It does not reconcile funds, issue a receipt, create an entitlement, post a ledger entry or initiate a payout. Reconciliation remains a distinct operation requiring independent review and source evidence. Live funds acceptance remains disabled.

## Cross-module integration finding

The new model was also added to MAD's explicit demo-cleanup disposition registry as retained governance evidence. The first repository-wide tenant/query-safety run caught the missing model disposition; the registry and its inventory test were updated so a new canonical Mongoose model cannot silently bypass the cleanup policy. The tenant/query-safety workflow is rerunning against the correction.

## Validation

A focused Node test suite covers persistence, tenant scoping, idempotent replay, payload conflict, audit rollback, invalid status/actor/input and pre-session grant/evidence checks. Exact-head CI is required before merge. Model compilation and live MongoDB replica-set/index/transaction acceptance remain separate gates.

## Remaining ACC work

Add an independently authorized reconciliation-decision persistence path, durable evidence registry and integrity verification, provider/bank sandbox adapters, source statement matching, exception/hold workflows, correction/reversal linkage, operational access controls and authenticated route integration. No production funds are accepted.
