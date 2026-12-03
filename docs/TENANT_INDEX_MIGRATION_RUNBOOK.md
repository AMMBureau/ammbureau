# Tenant Index Migration Runbook — AuthToken

**Purpose:** Safely replace the legacy global unique `tokenHash_1` index with tenant-scoped uniqueness on `{ tenantId: 1, tokenHash: 1 }`.

**Do not execute until:** a maintenance window is approved, a verified backup and restore point exist, the application candidate containing the compound index is reviewed, and the target database/environment is confirmed.

## 1. Inspect current indexes and duplicates

Run in the intended database:

```javascript
db.authtokens.getIndexes()
db.authtokens.aggregate([
  { $group: { _id: { tenantId: "$tenantId", tokenHash: "$tokenHash" }, count: { $sum: 1 } } },
  { $match: { count: { $gt: 1 } } },
  { $limit: 20 }
])
```

The duplicate query must return no rows. Confirm `tenantId` is present and correctly typed on every token record; resolve malformed records before proceeding.

## 2. Create the tenant-scoped index

```javascript
db.authtokens.createIndex(
  { tenantId: 1, tokenHash: 1 },
  { unique: true, name: "tenantId_1_tokenHash_1" }
)
```

Verify the new index appears in `getIndexes()` and is unique.

## 3. Remove the old global index only after verification

```javascript
db.authtokens.dropIndex("tokenHash_1")
```

Do not drop by guessed name. If the legacy index has a different name or options, stop and review the actual index definition before proceeding.

## 4. Post-migration verification

- Re-run `getIndexes()` and confirm the compound unique index exists and the old global index is absent.
- Run tenant-scoped token creation and consumption tests in a disposable database for at least two tenants.
- Confirm duplicate token hashes are rejected within one tenant and do not collide across separate tenants.
- Verify TTL expiry behavior remains active on `expiresAt`.
- Capture index listings, test logs, backup identifier, operator, timestamp, and rollback decision in the change record.

## Rollback

If the new index cannot be created or post-migration tests fail, stop application rollout. Restore the verified backup or recreate the prior global `tokenHash_1` unique index only after confirming no duplicate token hashes exist globally. Do not improvise index drops in production.