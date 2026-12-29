# Round784 — MAD cleanup inventory and receipt CI coverage

**Date:** 29 December 2026  
**Status:** Dedicated CI gate added.

## Finding

MAD has a declarative model inventory, tenant/batch-scoped side-effect-free preview planner, append-only cleanup receipt policy and immutable receipt model guards. These are important safety controls: the inventory test compares registered cleanup entries with every persisted model schema, while the receipt tests bind outcomes to the preview fingerprint and require evidence for mutation outcomes.

The repository had no dedicated MAD cleanup policy workflow to ensure these tests ran whenever these files changed.

## Changes

- Add `.github/workflows/mad-cleanup-policy.yml`.
- Trigger on push and pull-request changes to the inventory, preview/receipt policies, receipt model, all three regression suites and the workflow itself.
- Run inventory/preview, receipt and model-guard suites together under Node 22.
- Index this round in the project documentation.

## Safety boundary

This is a test gate, not a cleanup executor. Preview plans remain non-executable and caller-snapshot-limited. No database writes, object-store deletions, credential revocations, notification cancellations or receipt persistence are added. MAD remains non-operational for destructive cleanup until authoritative complete inventory, authenticated execution, legal-hold enforcement, durable receipt persistence, idempotency, compensation and runtime acceptance are implemented and tested.
