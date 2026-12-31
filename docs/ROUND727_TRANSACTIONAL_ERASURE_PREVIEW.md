# Round727 — Transactional data-rights erasure preview service

- Status at Round727 creation: implementation candidate; service CI coverage is now present; MongoDB replica-set/runtime acceptance remains pending.
- Service: `server/dataRightsErasurePreviewService.mjs`
- Tests: `server/dataRightsErasurePreviewService.test.mjs`

The service creates a tenant-scoped ErasurePlan only for an approved account-deletion request with distinct subject, reviewer and approver identities. It derives tenant and subject from the persisted request, invokes a trusted server-side inventory provider, checks active non-expired account legal holds, applies bounded category/hold/blocker collections, and commits the preview plus append-only audit in the shared MongoDB transaction.

Caller-supplied inventory is rejected. The preview remains non-executable: policy approval, executor, retention automation, backup propagation and receipt-generation capabilities are all explicitly false; no export, erasure, anonymization, retention action or completion receipt is produced. An incomplete inventory or any blocker prevents an unblocked preview; an active legal hold yields `blocked_by_hold`.

## Required before operational use

1. Wire the service only from an authenticated, tenant-scoped server composition root; do not trust actor, tenant, subject or inventory values from a client.
2. Implement and independently review the inventory provider for every AMMB data store, object store, integration, notification, analytics and backup.
3. Verify legal-hold expiry/release policy, shared-data handling, retention schedules and jurisdictional obligations with qualified privacy/legal reviewers.
4. Add replica-set integration tests for cross-tenant access, concurrent duplicate previews, legal-hold races, transaction abort and audit failure.
5. Keep export/erasure executors disabled until retention automation, backup propagation, append-only receipts and recovery controls are separately implemented and accepted.

This service is a durable preview workflow increment, not a data-erasure executor or proof of end-to-end privacy compliance. Production remains NO-GO pending the wider build, security, runtime and staging gates.


## Round823 current-status reconciliation — 30 December 2026

The service and test suite are present in canonical main and included in the audit/data-rights CI workflow alongside tenant transaction/scope and legal-hold/preview-only policy tests. CI uses in-memory transaction harnesses; no MongoDB replica-set/write-concern acceptance is claimed. The service remains a preview planner only: no export, deletion, anonymization, backup purge, legal-hold release or completion receipt is enabled. Authenticated route composition, complete inventory provider, legal/privacy review and production acceptance remain open.
