# Round748 — MAD demo cleanup preview plan

**Date:** 29 December 2026  
**Workstreams:** MAC/MAD demo-data lifecycle; issues #3 and #4  
**Status:** Deterministic preview-only plan policy implemented; no cleanup execution or live inventory.

## Change

Adds `buildDemoCleanupPreviewPlan` to `server/demoDataCleanupInventoryPolicy.mjs`.

The planner:
- Accepts a bounded, dense, caller-supplied record snapshot and exact tenant/batch scope.
- Requires demo provenance on every target and rejects unknown models, duplicate model/record identities, cross-tenant records, cross-batch records and non-demo records.
- Classifies each target using the canonical model inventory: delete demo-owned records, delete encrypted evidence before metadata, revoke demo-owned credentials, cancel demo-owned pending outbox delivery, retain governance evidence, or never delete.
- Emits only model names, record IDs, action classifications and aggregate counts; it does not copy member/profile content into the plan.
- Is explicitly non-executable and side-effect-free.

Recovery-governance CI now runs the complete inventory and preview policy suite.

## Important limits

This is a preview of a supplied snapshot, not an authoritative database inventory. It does not query every tenant model, enumerate external evidence objects, revoke credentials, cancel notifications, delete records, write a durable cleanup receipt or prove retry behavior. The output explicitly requires an external evidence inventory and durable cleanup receipt before any future execution design.

## Remaining acceptance

- Connect to a trusted tenant-scoped database inventory source and prove completeness across every registered model.
- Reconcile encrypted moderation evidence metadata against private object storage, including orphan/missing/infected evidence semantics.
- Define durable intent/completion receipts and crash-safe idempotent execution.
- Preserve legal holds, appeals, safety reports and audit evidence under approved retention rules.
- Run disposable multi-tenant database/object-store and browser E2E with failure injection and non-demo preservation.

No destructive cleanup is enabled. Production remains NO-GO.
