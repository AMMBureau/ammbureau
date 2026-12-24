# Round487 — Notification outbox and erasure-plan lifecycle safeguards

**Date:** 24 December 2026  
**Canonical repository:** AMMBureau/ammbureau

## Verified repository changes

### PR #514 — notification outbox lifecycle integrity

Merged as `1c0dbc02e89074629a180dc51e99079d4eb9d38f`.

The model now validates delivery-state evidence: processing requires a lease token; non-processing states cannot retain a lease; sent requires a sent timestamp; failed requires an error code; attempts must be a non-negative safe integer. Query updates to lifecycle fields and replacement operations are rejected. The policy tests and registration-order test are part of recovery-governance CI.

PR-head and post-merge workflows passed: frontend build/tests, tenant query safety and recovery governance.

**Boundary:** this is a model-level state consistency guard. It does not implement an atomic worker claim, lease expiry/reclaim, idempotent provider send, retry scheduling, provider integration, or a transactional notification outbox writer. Direct driver and uncovered bulk-write paths still require separate controls.

### PR #515 — erasure plan preview-only integrity (in progress)

This change keeps erasure plans explicitly non-executable until the real erasure executor, retention automation, backup propagation and receipt generation exist and are accepted. It rejects execution timestamps/receipts and readiness flags that would falsely claim those capabilities. It also blocks query updates/replacements to execution and approval lifecycle fields and validates approval evidence shape.

Policy tests cover preview-only acceptance, false readiness flags, prohibited execution evidence, approval evidence, query update bypasses, accessor-backed values and cycles. Middleware registration-order coverage is included.

**Boundary:** no erasure executor, data inventory, legal basis decision, live hold evaluation, external storage deletion, backup expiry verification or signed receipt is implemented by this change. Plans remain preview-only; do not describe account deletion as operational.

## Current whole-ecosystem status

The programme remains organised across 18 domains: global Muslim marriage market; competitors; Uganda operations; African expansion; diaspora; marriage governance; identity/authentication; privacy/data rights; discovery/matching; introductions/Wali; verification/moderation; communications; payments; multi-tenancy/chapters; autonomous AI agent; tenant-partitioned RAG; MAC/MAD; and operational assurance.

Current code foundations include React/Vite preview UI, the 249-entry geography catalogue, selected domain models, tenant context/query protections, privacy projection, abuse triage, cross-border assessment/evidence policies, consent/data-rights/legal-hold lifecycle policies, append-only audit model protection, notification outbox lifecycle validation, and CI regression suites.

Still not operationally accepted: complete authenticated application; complete historical source integration; production-grade auth/session/MFA/passkeys; persistent discovery/matching; full introduction/Wali orchestration; live verification/moderation; private messaging/media; payment processing/reconciliation; authenticated data-rights workflows and erasure executor; transactional audit/outbox worker; universal cross-border egress enforcement; live MongoDB tenant-isolation acceptance; MAC vault/provider synchronization; MAD lifecycle; durable AI/RAG/Telegram; and production backup/restore/rollback.

The 97 requirements remain UNVERIFIED — NOT ACCEPTED. Production remains NO-GO.

## Next parallel engineering work

1. Notification worker: atomic claim/lease expiry/reclaim, idempotency, retries, provider result normalization and delivery audit.
2. Erasure service: authenticated request/approval, complete data inventory, legal-hold checks, policy-approved actions, external storage/backup propagation and verifiable receipts.
3. Audit/outbox: transaction-bound event writer, failure handling and tamper-evident evidence.
4. Tenant isolation: direct-driver/bulk-write boundaries and disposable MongoDB adversarial tests.
5. Frontend/source: reproducible install/build and provenance-based Round20/Iteration16/Round23 reconciliation.
6. Product modules: member journeys, matching, introductions, Wali, verification, moderation, messaging, payments, chapters.
7. MAC/MAD/AI: vault, provider adapters, demo lifecycle, agent governance, RAG and Telegram.
8. Release assurance: accessibility, localization, observability, incident response, backup/restore and staging acceptance.

## Governance

Ordinary source, documentation, test and CI changes continue under the user's standing authorization. Do not bypass required CI, branch governance, provenance, secret-handling, legal review or production acceptance. Never place secret values in repository documentation or source.
