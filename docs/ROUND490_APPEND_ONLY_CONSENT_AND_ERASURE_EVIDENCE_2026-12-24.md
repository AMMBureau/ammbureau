# Round490 — append-only consent and erasure evidence

**Date:** 24 December 2026  
**Repository:** AMMBureau/ammbureau

## Audit finding

The repository contained tenant-scoped ConsentRecord history and ErasureReceipt evidence models. The source definitions did not explicitly prevent updates, replacement, deletion, or batch-write mutation of those records. Consent history and issued erasure receipts should not be silently rewritten after creation.

## Merged remediation

Merged PR #519 introduces a small fail-closed append-only policy and dependency-free tests. It applies the policy to:
- `ConsentRecord`
- `ErasureReceipt`

Allowed:
- Creating a new record through ordinary document save.

Rejected:
- Saving an existing record.
- Query updates and replacements.
- Query and document deletion.
- Mongoose model `bulkWrite` and `bulkSave`.

The tenant-isolation plugin and existing schema/index definitions are retained. Registration-order regression tests ensure guards are registered before model compilation. Recovery governance runs both the policy and registration tests.

## Scope and limitations

These are Mongoose model-layer controls. They do not prevent direct MongoDB collection/driver writes, connection-level multi-model operations, administrator actions, alternate connections or out-of-band scripts. They do not provide authenticated consent capture, revocation workflows, a legal retention schedule, a production erasure executor, or a verified signed receipt issuer.

Consent history and erasure receipts may contain personal or pseudonymous data. A separately governed retention and privacy-preserving disposition process is still required; this change does not authorize indefinite retention or prevent legally required deletion through an approved process.

## Release posture

PR #519 merged at `9903a42187aae7a6009e55e8a3bfc666b09daca3`; all five exact-head checks passed. No production data was changed. All 97 requirements remain UNVERIFIED — NOT ACCEPTED. Production remains NO-GO.
