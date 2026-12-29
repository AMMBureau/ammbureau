# Round718 — Atomic tenant mutation, audit and outbox boundary

- Status: proposed; pending CI and application composition integration.
- Implementation: `server/tenantMutationTransaction.mjs`
- Tests: `server/tenantMutationTransaction.test.mjs`

The transaction coordinator requires a normalized tenant scope, an ObjectId-shaped actor, explicit action/target identifiers, a trusted tenant-context runner, the canonical AuditLog and NotificationOutbox models, and a MongoDB connection. It executes the supplied domain mutation, appends one immutable audit event, and inserts zero or more notification outbox rows in the same MongoDB session transaction. Any failure rejects the transaction; the session is always closed.

Audit metadata is copied from plain data properties only, bounded by depth/size, and rejects keys that indicate credentials, tokens, secrets or authorization material. Notification rows accept only the declared recipient/category/content/idempotency fields; tenant ownership is injected from trusted scope, never caller input.

External delivery must occur after commit through the outbox worker. The domain callback must use the supplied session for every database operation and must not perform network side effects. MongoDB transactions require a replica set or sharded deployment configured to support transactions.

This is a reusable persistence primitive, not an authenticated route, authorization policy or complete workflow. The application composition root must inject the real authenticated tenant context and models; callers must still enforce role/consent/legal eligibility and use tenant-scoped, version-conditional mutations. No live notification provider or production route is activated by this change.
