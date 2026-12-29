# Round728 — Transactional notification outbox worker service

- Status: implementation candidate; CI and replica-set acceptance pending.
- Service: `server/notificationOutboxWorkerService.mjs`
- Tests: `server/notificationOutboxWorkerService.test.mjs`

This increment connects the existing pure email-outbox lease/retry policy to tenant-scoped Mongoose document persistence. Claim, complete and fail transitions load a record under the trusted tenant, require an explicit expected version, authorize the worker, apply the pure lease transition and save the document with optimistic concurrency. The mutation and append-only audit are committed through the shared MongoDB transaction helper.

The service does not send email. A worker must deliver externally only after a successful claim and must use the returned lease token for completion/failure. Provider calls must never occur inside a MongoDB transaction. Lease tokens and provider credentials are not copied into audit metadata.

## Migration and operational gates

1. Existing records without the new `version` key fail closed with `OUTBOX_VERSION_MIGRATION_REQUIRED`; deploy a reviewed backfill before enabling this service.
2. Wire only through an authenticated worker composition root and a trusted worker authorization callback.
3. Add replica-set tests for two competing workers, expired-lease reclamation, transaction retry, audit failure, provider success followed by completion failure, and duplicate delivery semantics.
4. Build a durable provider adapter/outbox dispatcher with secret-vault configuration, idempotency, dead-letter handling and delivery reconciliation.
5. Verify notification consent, category preferences, legal/security mandatory delivery and tenant isolation end-to-end.

This is a durable state-transition service, not a complete notification delivery system. No provider integration or live delivery is claimed. Production remains NO-GO pending the wider gates.
