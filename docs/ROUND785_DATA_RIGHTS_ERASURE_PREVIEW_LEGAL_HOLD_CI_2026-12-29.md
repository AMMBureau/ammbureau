# Round785 — Data-rights erasure preview and legal-hold CI coverage

**Date:** 29 December 2026  
**Status:** Privacy workflow coverage expansion.

## Finding

The audit/data-rights workflow covered audit integrity, reviewer identity and data-rights lifecycle policy, but omitted several existing safety-critical suites: transactional request transitions, transactional erasure preview creation, request model guards, legal-hold lifecycle, erasure-plan collection bounds and preview-only execution restrictions.

These tests protect tenant-scoped transactional changes, immutable subject/reviewer constraints, legal-hold chronology, bounded plan inputs and the explicit prohibition on erasure execution.

## Changes

- Add the omitted implementation, test and model paths to both push and pull-request filters.
- Run six additional regression suites in the existing audit/data-rights workflow.
- Preserve existing audit integrity, registration, independent reviewer and lifecycle tests.
- Index this round in the canonical documentation.

## Safety boundary

This is automated test coverage only. Erasure plans remain preview-only; no data export, deletion, anonymization, legal-hold release, backup purge or receipt issuance is enabled. Production erasure execution remains blocked pending complete data inventory, legal/privacy approval, verified backups/retention propagation, authorized execution, immutable receipts and end-to-end acceptance.
