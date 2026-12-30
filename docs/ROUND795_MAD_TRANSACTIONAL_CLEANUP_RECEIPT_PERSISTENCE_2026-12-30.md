# Round795 — transactional MAD cleanup receipt persistence foundation — 30 December 2026

**Canonical repository:** `AMMBureau/ammbureau`  
**Workstream:** Master Admin Dashboard (MAD), demo-data lifecycle and audit integrity  
**Status:** Source and focused policy CI verified; destructive cleanup remains disabled.

## Delivery

Added:
- `server/demoCleanupReceiptRecordingService.mjs`
- `server/demoCleanupReceiptRecordingService.test.mjs`

Updated:
- `.github/workflows/mad-cleanup-policy.yml`
- `docs/MAC_MAD_AND_ENVIRONMENT_GOVERNANCE.md`

The service accepts only a fixed-shape request containing tenant scope, actor, batch, idempotency key, planned targets and outcomes. It normalizes tenant scope, requires a valid actor ObjectId, recomputes the canonical SHA-256 plan fingerprint from tenant + batch + exact targets, and delegates complete outcome validation to the existing receipt policy.

It persists an immutable `DemoCleanupReceipt` and append-only audit event through `commitTenantMutation` in one tenant transaction. The tenant/idempotency-key lookup returns the existing receipt for an identical receipt hash and rejects reuse of the key with changed receipt content. Audit failure aborts the transaction. Raw payloads and secrets are excluded by policy/model.

The service explicitly records evidence only. It does **not** delete records or object-store data, revoke credentials, cancel notification jobs or otherwise execute cleanup.

## Focused tests

Five service tests cover:
1. Tenant-scoped receipt and audit persistence in one transaction.
2. Idempotent replay without a duplicate receipt insert.
3. Idempotency-key conflict when receipt content differs.
4. Transaction rollback when audit persistence fails.
5. Invalid actor and hostile top-level input rejection.

The MAD cleanup workflow now includes the service and test in both push and pull-request path filters and executes the new test suite alongside inventory, receipt-policy and model-guard suites.

## Verification

- MAD inventory/receipt policy passed on exact workflow commit `9f433fd9e2e1f65345ff7676e183762cdac82cd5`: [run 52644257996](https://github.com/AMMBureau/ammbureau/actions/runs/52644257996).
- Recovery governance passed all three jobs on that exact commit: [run 52644258107](https://github.com/AMMBureau/ammbureau/actions/runs/52644258107).
- Frontend build/contracts passed on service/test commit `bf516c302d9716b6b459fda19050eb724862c686`: [run 52644237025](https://github.com/AMMBureau/ammbureau/actions/runs/52644237025).
- Recovery governance passed all three jobs on the service/test commit: [run 52644237095](https://github.com/AMMBureau/ammbureau/actions/runs/52644237095).

## Remaining acceptance gates

1. Register the service and model in the actual application composition root and verify migration/index preflight.
2. Run MongoDB replica-set integration tests for unique-index races, concurrent idempotency requests, transaction retries and audit rollback.
3. Replace caller-supplied planned target snapshots with a complete authoritative database and object-store inventory bound to tenant and batch.
4. Verify external deletion evidence and dependency order (especially encrypted moderation evidence before metadata).
5. Integrate legal-hold checks, credential revocation, notification cancellation and retry/compensation protocols without weakening append-only audit retention.
6. Add an authenticated operator route with least-privilege authorization, MFA step-up, approval and rate limits.
7. Perform staging acceptance with restore/rollback evidence and an independently reviewed retention policy.

**Operational classification:** MAD now has a source-level transactional receipt writer with focused CI coverage. It does not have a production cleanup executor. No destructive cleanup was enabled. Production remains **NO-GO**.
