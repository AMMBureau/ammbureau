# Active-request uniqueness: preflight and controlled index rollout

Date: 20 December 2026  
Canonical base: `f5b06e064bf38d1f4ea3de6325bc356d15a519a1`  
Status: dependency-free migration helper and mock-backed tests; **not connected to application startup and not applied to any database**.

## Why this exists

The canonical model snapshots lack database-enforced active-request uniqueness for three workflows. Read-before-create checks cannot prevent two concurrent requests from both observing no existing record.

| Collection | Active predicate | Unique key |
|---|---|---|
| `datarightsrequests` | `requestType=account_deletion` and status `pending` or `in_review` | `tenantId, accountId, requestType` |
| `verificationcases` | status `pending` or `in_review` | `tenantId, accountId, type` |
| `walirelationships` | status `invited` or `connected` | `tenantId, memberId` |

## Included implementation

- `server/activeRequestIndexPreflight.mjs` exposes a read-only duplicate preflight and an explicitly gated index application function.
- `scripts/active-request-index-preflight-tests.mjs` uses Node's built-in test runner and a mock MongoDB Db-like adapter; no external dependency or database is required.
- Preflight output contains collection/index names, duplicate-group sample counts and counts of active records with missing tenant/owner keys only. It never returns tenant IDs, account/member IDs or request contents.
- Active records with missing/null or non-ObjectId BSON tenant or owner keys block index creation; they must be reconciled before rollout.
- If any duplicate active group exists, no index creation is attempted. If active records have missing/null or non-ObjectId BSON tenant or owner keys, the result classifies that separately as `invalid_identity_active_requests`; simultaneous duplicate and invalid-identity findings are reported as `duplicate_and_invalid_identity_active_requests`. The redacted `blockers` flags let an operator distinguish the remediation path without exposing record identifiers.
- Applying indexes requires both the exact confirmation token `AMMB_ACTIVE_REQUEST_UNIQUE_INDEXES_V1` and an explicit `writesQuiesced: true` declaration. Index creation errors propagate and are never reported as success.

## Safe rollout procedure when the full server is integrated

1. Take and verify a restorable database backup.
2. Confirm actual MongoDB collection names and deployed model/status semantics against the selected integrated source revision.
3. Run `preflightActiveRequestIndexes(db)` in read-only mode and retain only the redacted summary.
4. If duplicates exist, stop. Have an authorized privacy/product operator review each conflict using a separately secured, access-controlled process. Do not silently delete, merge, cancel or reassign member records.
5. Schedule a maintenance window and quiesce writes to all three collections. A preflight followed by a live write race can otherwise make unique index creation fail; MongoDB's unique index build remains the final enforcement check.
6. Call `applyActiveRequestIndexes(db, { confirmation: ACTIVE_REQUEST_INDEX_CONFIRMATION, writesQuiesced: true })` from an authenticated operational migration runner. Do not call it automatically at application startup.
7. Verify the three named indexes and their partial predicates from MongoDB's index catalogue, then resume writes.
8. Ensure route handlers translate duplicate-key conflicts to a stable HTTP 409 response and use conditional state transitions. Those route handlers are not present in the canonical preview/server foundation and remain a separate integration requirement.

## Verification and limits

Run:

```sh
node --test scripts/active-request-index-preflight-tests.mjs
```

Eight tests cover read-only behavior, redacted output, duplicate blocking, missing-identity blocking and distinct mixed-blocker classification, explicit migration gates, all three unique partial index definitions, and propagation of index-build errors. These tests use a mock adapter; they do not prove compatibility with a deployed MongoDB version, collection naming, live index creation, route-level duplicate-key handling, or concurrent runtime behavior.

This helper is intentionally not wired to the current branch's absent full HTTP server/bootstrap. Do not claim uniqueness controls are operational until the integrated application includes the migration runner and route conflict handling, and a backed-up disposable MongoDB integration test verifies the exact index catalogue and concurrent request behavior.
