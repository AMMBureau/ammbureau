# Round788 — Privacy erasure-preview commit-boundary regression

**Date:** 29 December 2026  
**Status:** Preview-only privacy workflow test hardening.

## Change

Add a transaction-commit failure regression to the tenant-scoped erasure preview service tests. The test proves that a preview plan and audit event prepared inside the transaction do not result in a successful response if the database transaction fails to commit. It also verifies abort handling and session cleanup.

## Limits

The test uses an in-memory transaction harness. It does not implement export, deletion, anonymization, legal-hold release, backup purge, or production erasure execution. Erasure remains preview-only and policy-gated.
