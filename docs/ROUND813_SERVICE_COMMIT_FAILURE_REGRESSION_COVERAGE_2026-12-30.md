# Round813 — service-level transaction commit-failure regression coverage

**Date:** 30 December 2026  
**Branch:** `engineering/round813-transaction-commit-failure-service-coverage-2026-12-30`  
**Status:** focused test and CI coverage change; merge and exact-head checks pending until PR verification.

## Finding

A cross-service audit found that several tenant mutation services already tested domain/audit/provider failures but did not independently test a transaction that completes its callback and then fails at commit. The generic transaction helper's commit-boundary test is useful but does not prove that each service's own success result and persisted domain/audit/outbox state are handled correctly.

## Changes

Added service-level commit-failure regressions to:

- `demoCleanupReceiptRecordingService.test.mjs`: the cleanup receipt and audit callbacks execute, simulated commit fails, and both receipt/audit collections roll back; no success result is returned.
- `dataRightsRequestService.test.mjs`: the request transition, notification and audit callbacks execute, simulated commit fails, and request status/version/reviewer plus audit/outbox state are restored.
- `developerWebhookReplayClaimService.test.mjs`: replay claim, audit and delivery outbox callbacks execute, simulated commit fails, all three collections roll back and the claim is not accepted.
- `memberProfileMutationService.test.mjs`: profile fields/version, audit and notification outbox are restored after commit failure; no successful profile result is returned.
- `memberSafetyBlockService.test.mjs`: a new block and audit are rolled back when commit fails; no successful block result is returned.

Each harness explicitly snapshots its in-memory state before the transaction, injects a failure after the transaction callback completes, and restores state in its abort path. These tests are regression contracts, not a substitute for MongoDB replica-set, write-concern, transaction retry, or ambiguous-commit integration tests.

## CI coverage

The affected service tests are already included in their dedicated workflows: MAD cleanup receipt policy, audit/data-rights policy, provider webhook inbox, member profile mutation and member safety-block security. No duplicate workflow was introduced. The PR must pass these exact-head workflows plus tenant-isolation/privacy and recovery-governance checks.

## Scope and safety

No production code, live database, member data, provider credential, webhook secret, vault setting, cleanup execution, erasure execution, financial posting or external delivery is changed. The work strengthens test evidence only. Production remains **NO-GO**.