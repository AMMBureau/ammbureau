# Round823 — data-rights and erasure documentation status reconciliation

**Date:** 30 December 2026  
**Scope:** stale status statements in Rounds716, 723 and 727; current data-rights request and erasure-preview source/CI evidence.

## Findings

- Round716 still said required CI was pending and that no durable audit/outbox transaction existed. This is stale: the current data-rights request service uses the shared tenant transaction helper for selected domain, append-only audit and subject notification outbox writes; model/service tests are in the audit/data-rights workflow.
- Round723 still labelled the request service proposed/pending CI. The service and tests are present in canonical main and are run by CI. It supports start-review, reject, approve and subject-cancel transitions with expected-version/tenant scope and independent reviewer/approver checks.
- Round727 still labelled erasure preview CI as pending. The preview service and tests are present and run in CI with legal-hold, collection-bound and preview-only policy suites.

## Corrected operational boundary

The data-rights request service is not mounted behind authenticated API routes. Trusted production reviewer/approver authorization, replica-set runtime acceptance, evidence attachment, export generation, erasure execution, backup propagation, live notification delivery and independent legal/privacy acceptance remain open.

The erasure service creates tenant-scoped preview plans only. CI uses in-memory transaction harnesses and does not prove MongoDB replica-set/write-concern behavior. No export, deletion, anonymization, legal-hold release, backup purge or completion receipt is enabled. Production erasure execution remains **NO-GO**.

## Documentation changes

Updated Rounds716/723/727 with explicit current-status supersession notes and updated the root README, recovery status, implementation status, audit register, curated index, README and 689-entry documentation catalogue. Historical round context is preserved; only stale current-status wording is superseded.

All 97 requirements remain UNVERIFIED — NOT ACCEPTED. Production remains **NO-GO**.