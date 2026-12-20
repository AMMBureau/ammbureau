# Round257 — active-request BSON identity hardening

**Date:** 20 December 2026  
**Base `main`:** `512a3bc68ed3de67a968f9a3782dcf6ec39536dd`  
**Scope:** source-level hardening of the active-request unique-index rollout preflight  
**Release decision:** **PRODUCTION NO-GO**

## Finding

The Round251–253 helper blocked duplicate active groups and missing/null tenant or owner keys. A further legacy-data edge remained: a tenant or owner key can be present but stored using the wrong BSON type. MongoDB unique indexes distinguish BSON types; a string containing an ObjectId's hexadecimal representation is not the same index key as the ObjectId itself. Treating every non-null value as a valid identity could therefore permit logically duplicate records across malformed legacy representations.

## Change

The invalid-identity aggregation now checks the BSON type of every required identity field and counts active records where any field is not an ObjectId. This includes missing, null, string, numeric, and other malformed values. The checks apply to:
- `datarightsrequests`: `tenantId`, `accountId`
- `verificationcases`: `tenantId`, `accountId`
- `walirelationships`: `tenantId`, `memberId`

The output remains redacted: only aggregate counts are returned. Any invalid identity still blocks creation of all three indexes. Existing explicit confirmation and write-quiescence gates remain unchanged.

## Regression coverage

- Assert the aggregation uses `$type` and requires BSON `objectId` for every identity field in all three collections.
- Assert active records with malformed BSON identity types block all index creation.
- Retain duplicate, missing/null identity, combined blocker, explicit confirmation, write-quiescence, clean index specification and index-build failure tests.

## Verification boundary

The tests use a mock MongoDB Db-like adapter. They validate pipeline construction and fail-closed control flow, not MongoDB server execution. No live database was contacted, no index was applied, and no existing data was modified. A disposable MongoDB integration test should still confirm the aggregation behavior against the target server version before the migration is authorized.

Route-level duplicate-key to HTTP 409 handling, real collection/index catalogue verification, concurrent request tests, authenticated application integration and production deployment remain outstanding.

**Production remains NO-GO.**
## Merge and CI verification

- Implemented in PR [#185](https://github.com/AMMBureau/ammbureau/pull/185), merged to canonical `main` as `6fcb90d241ae0df6e8ce90fac1cc77cf4550d56c`.
- PR-head tenant-query-safety and recovery documentation invariants passed (runs `50583735110` and `50583735102`).
- Post-merge tenant-query-safety and recovery documentation invariants passed on the exact merge commit (runs `50583770790` and `50583770822`).
- The merge changes the source preflight and tests only; no MongoDB connection or index creation occurred.