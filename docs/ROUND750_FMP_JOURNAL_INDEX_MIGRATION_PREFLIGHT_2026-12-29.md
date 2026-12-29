# Round750 — FMP journal unique-index migration preflight

**Date:** 29 December 2026  
**Workstream:** Finance, Monetization & Partnerships (FMP)  
**Status:** Read-only migration gate and duplicate-detection pipelines added; no database migration executed.

## Change

- Adds tenant-scoped aggregation pipelines for duplicate `journalId`, `idempotencyKey` and string-valued `reversalOfJournalId` groups.
- Projects only a boolean duplicate-group marker; tenant IDs and journal/business identifiers are not returned by the pipeline.
- Evaluates aggregate counts, missing-tenant-document count, verification of existing index definitions and verified-backup evidence.
- Fails closed on any duplicate group, document without tenant scope, unverified index definition or missing backup.
- Reports `migrationEligible` separately from `indexCreationAuthorized`; the latter is always false.
- Explicitly retains replica-set concurrency verification and operator approval as independent gates.
- Adds adversarial tests and recovery-governance CI.

## Execution boundary

This is not a database connection or migration runner. It does not read the live database, repair duplicate records, build indexes, change journal data or authorize concurrent writes. A `preflight_clear` result means only that the supplied evidence passed this pure policy; it is not proof that the evidence came from the live database.

## Remaining FMP migration gates

1. Run the three aggregate pipelines against the authoritative production-like FinanceJournal collection under a read-only, tenant-authorized operational identity.
2. Verify all existing index key patterns, uniqueness, names and partial filters from MongoDB's actual index catalog.
3. Verify every FinanceJournal document has valid tenant ownership; reconcile duplicate groups through reviewed append-only corrections, never silent deletion.
4. Confirm a restorable backup and restore rehearsal.
5. Apply the canonical indexes through a separately reviewed migration with controlled lock/traffic plan.
6. Run replica-set concurrency tests for duplicate journal IDs, idempotency keys and competing reversal attempts.
7. Verify tenant isolation, audit coupling and rollback/restore procedures before enabling authenticated finance routes.

FMP remains shadow-only. No live postings, investment returns or partner payouts are enabled. Production remains NO-GO.
