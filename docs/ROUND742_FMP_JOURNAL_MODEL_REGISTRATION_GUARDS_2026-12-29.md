# Round742 — FMP journal model and service registration guards

**Date:** 29 December 2026  
**Workstream:** FMP ledger; follow-up to Round741  
**Status:** Static registration regression guards added; CI pending.

## Change

Extended `scripts/tenant-model-registration-tests.mjs`, which already runs in recovery-governance CI, to verify that the canonical `FinanceJournal` model:
- Imports and applies tenant isolation before model compilation.
- Has only the `shadow` ledger mode.
- Keeps idempotency and payload hash immutable.
- Declares tenant-scoped unique journal/idempotency constraints and the unique reversal-of index.
- Rejects existing-document saves, update/replace/delete paths, insertMany and bulk writes.
- Validates reversal reference/reason consistency.

A second registration test ensures the transactional append service delegates mutation and audit to the shared tenant transaction helper, uses shadow-only mode, and contains explicit idempotency and reversal-content mismatch guards.

Also aligned the service's `sourceType` length with the Mongoose model's 80-character field bound.

## Boundary

These are source-level registration checks, not MongoDB schema compilation or live index migration. The service remains shadow-only. Runtime transaction, unique-index rollout, concurrency, backup/restore, authenticated route and accounting acceptance remain open.
