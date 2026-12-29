# Round769 — immutable FMP synthetic ROI shadow snapshots

**Date:** 29 December 2026  
**Workstream:** FMP issue #910  
**Status:** Tenant-scoped persistence schema and source guards; no authenticated writer, partner statement, accounting posting or payout.

## Implemented

- Added `server/models/RoiShadowSnapshot.ts` as an append-only Mongoose model.
- Stores the exact bounded synthetic calculation inputs, formula version, currency, calculation date, input/result SHA-256 hashes, partner contract versions, allocation outputs and reconciled pool totals.
- Restricts records to `syntheticOnly: true`, `fmp-shadow-v1` and `synthetic_shadow_only`; no live/realised return state exists.
- Adds tenant-scoped unique scenario/formula/snapshot-version identity and a tenant/date query index.
- Validates bounded one-to-one partner/allocation membership, unique partner IDs, total allocation equality and the supplied pool ceiling.
- Blocks updates, replacement, deletion, insertMany and bulk mutation bypasses.
- Registers the model as retained governance evidence and adds exact-source model guard coverage to FMP policy CI.

## Explicit limits

This is a schema and source-guard increment only. It does not implement a service that computes and persists snapshots atomically, verify hashes against canonical calculator inputs at write time, expose partner statements, establish an authenticated read API, or run live MongoDB index/transaction tests. No real partner data, funds, payable entitlements, investment offers, wallet or payout instruction is supported.

The pool ceiling is caller-supplied evidence, not proof of legally distributable profit. Shadow allocations are not owed returns and must not be displayed as realised amounts.

## Next acceptance gates

1. Add a tenant-authorized writer that recomputes the calculator result and both hashes server-side inside a transaction with audit evidence.
2. Verify unique indexes and concurrent version conflicts on a disposable replica set.
3. Add role-filtered partner statement projections with aggregate-only programme reporting and dispute/correction history.
4. Run multi-tenant, hash-tampering, retry/idempotency, append-only and audit-failure integration tests.
5. Keep payout, wallet and real-money execution disabled pending jurisdictional, accounting, AML/KYC, Sharia (where represented) and independent approval.

FMP remains non-operational; production remains NO-GO.
