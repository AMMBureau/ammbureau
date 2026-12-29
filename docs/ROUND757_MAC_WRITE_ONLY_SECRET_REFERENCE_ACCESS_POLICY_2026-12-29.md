# Round757 — MAC scoped write-only secret reference access policy

**Date:** 29 December 2026  
**Status:** Pure reference-use authorization policy implemented; vault storage and provider injection remain unimplemented.

## Implemented

- Binds an opaque secret reference to tenant, provider, version, purpose, workload and deployment.
- Requires an active reference, future expiry and explicit approval evidence reference.
- Allows only narrowly scoped one-time provider injection; never returns secret material.
- Explicitly forbids model reads, export, raw-secret persistence and raw-secret logging.
- Rejects purpose substitution, revoked/rotation-pending references, unknown fields and accessor-backed input.
- Adds adversarial tests and recovery-governance CI coverage.

## Operational boundary

This is not a vault. It does not authenticate an operator, verify the approval reference, retrieve a secret, inject environment variables, persist one-time-use claims, rotate/revoke a credential or contact a deployment provider. The approval evidence and reference metadata are caller-supplied and are not independently verified here.

Production implementation requires a hardened vault backend with envelope encryption and KMS/HSM-backed key management; tenant/provider-scoped reference storage; write-only secret creation and rotation; one-time atomic use claims; in-memory-only provider injection with redaction; version pinning; expiry/revocation propagation; authenticated dual-control approvals; immutable access receipts; secret scanning; backup/restore and disaster recovery; provider adapter isolation; and integration tests proving secret bytes never enter logs, API responses, repository files or model context. MAC deployment execution remains disabled.
