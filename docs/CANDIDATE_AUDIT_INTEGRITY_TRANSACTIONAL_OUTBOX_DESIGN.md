# Audit-integrity remediation candidate — transactional outbox

**Candidate status:** DESIGN / REVIEW ONLY. No application source has been changed by this candidate.
**Base:** main at `ba67183446ad858cc0bef270c66e2c1822c614e1`.
**Related blocker:** GitHub issue #32.
**Release status:** Production NO-GO.

## Purpose

Prevent security-sensitive state transitions from reporting success when their audit evidence is not durably recorded. The recovered Round20 candidate's shared audit helper catches `AuditLog.create` failures and returns normally. A naive change that merely throws from that helper is unsafe when a route has already committed its business mutation.

This branch isolates the remediation design from the unreconciled Round20 / Iteration16 application source. It is not a source integration and is not evidence that issue #32 is fixed.

## Required architecture

1. **Inventory and classification**
   - Enumerate every audit helper call and every security-sensitive mutation that depends on it.
   - Classify events as critical security audit, operational audit, or best-effort telemetry.
   - Critical examples include tenant provisioning/settings/plan/status, roles and chapter scope, MFA/passkey changes, moderation assignment/decision/appeals, demo-data generation/visibility/deletion, privacy erasure, and platform-admin actions.

2. **Transactional persistence where supported**
   - When the business mutation and audit record share the same MongoDB deployment/session, execute both in one MongoDB transaction.
   - Require transaction-capable topology and explicit session propagation to every write.
   - Abort the transaction if the audit record cannot be persisted.
   - Do not send success until transaction commit is acknowledged.
   - Do not silently downgrade to a non-transactional path.

3. **Transactional outbox where a transaction boundary is needed**
   - Within the same transaction as the business mutation, write an immutable outbox event with a unique event ID, tenant ID, actor ID, action, target reference, schema version, timestamp, and redacted metadata.
   - Enforce idempotency with a unique event ID / deduplication key.
   - A worker leases pending events, writes the durable audit record idempotently, and marks the outbox event delivered only after the audit write is acknowledged.
   - Retry transient failures with bounded exponential backoff and jitter; preserve terminal failures for operator reconciliation.
   - Expose backlog age/count, attempts, last error class, and tenant-safe reconciliation status without exposing secrets.
   - Retain outbox records according to the audit retention policy; do not delete undelivered events.

4. **No unsafe fallback**
   - A critical operation must never fall back to console-only logging.
   - If neither a database transaction nor a durable outbox can be established, reject the operation before mutation or roll back the entire transaction.
   - Do not return success while an event is merely held in process memory.
   - Best-effort telemetry must be explicitly classified and must never be used as the audit evidence for privileged actions.

5. **Privacy and tenant isolation**
   - Persist tenant scope server-side; do not trust tenant IDs supplied by clients.
   - Record actor identity and authorization context needed for accountability, without copying session cookies, bearer tokens, passwords, database URIs, encryption keys, MFA seeds, recovery codes, raw appeal tokens, or uploaded evidence contents.
   - Use allowlisted metadata schemas and redaction tests.
   - Restrict outbox read/replay/reconciliation operations to authorized platform operators with step-up authentication and their own audit trail.

## Required failure-injection tests

For each critical action family, inject failures at:
- business mutation write;
- outbox insert;
- transaction commit;
- audit sink insert;
- worker crash before audit insert;
- worker crash after audit insert but before outbox acknowledgement;
- duplicate delivery / replay;
- prolonged sink outage and retry exhaustion;
- tenant mismatch / unauthorized reconciliation.

Assertions:
- No success response or committed business mutation without a durable audit record or a committed outbox event.
- Transaction rollback leaves neither mutation nor audit/outbox partial state.
- Outbox replay produces exactly one logical audit event.
- Worker crash at every boundary is recoverable without loss or duplicate logical events.
- Tenant A cannot read, replay, or reconcile Tenant B's events.
- Secret-bearing values never appear in audit payloads, logs, errors, or test snapshots.
- Outbox backlog is observable and terminal failures require explicit operator resolution.

## Implementation sequence after source lineage is resolved

1. Reconcile Round20 and Iteration16 source at file / function / security-contract level.
2. Select the authoritative audit helper and mutation boundaries only after the full call-site inventory.
3. Implement transaction session propagation or outbox persistence in the candidate source tree.
4. Add schema/index migration and worker lifecycle with idempotent delivery.
5. Add the failure-injection matrix above.
6. Run offline tests, dependency-backed builds, and disposable MongoDB replica-set integration tests.
7. Review the complete diff and security implications before any merge.

## Explicit non-goals

- No direct edit to `main`.
- No production database connection or migration.
- No production deployment.
- No credential or secret handling.
- No claim that issue #32 is resolved.
- No assumption that a standalone MongoDB server supports multi-document transactions; use a disposable replica set for transaction tests.

## Gate dependencies

- Repository branch protection and required CI checks must be configured by a repository administrator before application-source integration.
- Exact Round72–Round76 patch artifacts remain unrecovered; this candidate does not reconstruct or impersonate them.
- Dependency installation remains blocked by the previously recorded registry DNS / offline-cache failure and missing lockfile.
