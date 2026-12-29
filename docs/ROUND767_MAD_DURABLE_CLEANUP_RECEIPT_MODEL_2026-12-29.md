# Round767 — MAD durable cleanup receipt persistence foundation

**Date:** 29 December 2026  
**Workstreams:** MAC/MAD demo-data lifecycle; issues #3 and #4  
**Status:** Tenant-isolated append-only receipt schema added; persistence service, authoritative inventory and cleanup execution remain unimplemented.

## Change

Added `server/models/DemoCleanupReceipt.ts` as a persisted receipt contract aligned with the pure receipt policy from Round755.

- Applies the shared tenant-isolation plugin.
- Adds tenant-scoped unique idempotency and receipt-hash indexes.
- Stores only bounded lifecycle evidence: batch, plan fingerprint, receipt hash, actor, completion time and per-target model/record/action/status plus evidence or reason references.
- Excludes raw payloads and secrets at schema level.
- Makes receipt identity and outcome evidence immutable.
- Validates outcome-count consistency, evidence for mutating outcomes, reason codes for retained/blocked outcomes, and never-delete/governance retention.
- Blocks query updates, replacements, deletes, insertMany and bulk mutation bypasses.

The canonical demo cleanup inventory now classifies `DemoCleanupReceipt` as retained governance evidence. Lifecycle deletion registration tests include the new model. Focused source-guard tests cover tenant scope, indexes, immutability and append-only guards.

## Limits

This is a schema and model-guard foundation only. It does not create an authenticated receipt persistence service, transactionally couple receipts to cleanup mutations, establish a unique-index migration result in MongoDB, prove cross-process idempotency, or perform any cleanup. The model must not be treated as proof of durable receipt writes until replica-set integration and failure-injection tests pass.

## Next acceptance gates

1. Implement authenticated tenant-scoped receipt creation with exact server-derived actor, tenant and batch identity.
2. Persist the receipt in the same transaction/outbox boundary as the corresponding cleanup state transition where supported.
3. Prove unique-index creation and duplicate/replay handling against a disposable MongoDB replica set.
4. Add crash/retry and audit-persistence failure tests, plus two-tenant isolation checks.
5. Keep destructive cleanup disabled until complete database and private-object-store inventory, legal holds, retention and restore evidence are verified.

Production remains **NO-GO**.
