# Round722 — Tenant-scoped member profile mutation service

- Status: proposed; pending CI and authenticated composition integration.
- Service: `server/memberProfileMutationService.mjs`
- Tests: `server/memberProfileMutationService.test.mjs`

This self-service mutation path loads a Member by both record ID and trusted tenant scope, requires an injected authorization check for the active authenticated account and tenant membership, binds the member's immutable accountId to the actor, checks the caller's expected version, and saves through Mongoose optimistic concurrency.

The allowed patch is limited to member-owned profile text, age/gender, profile visibility and explicit discovery field-visibility preferences. It rejects account/tenant ownership, verification, Wali, chapter, photo-consent and other protected workflow fields. Audit metadata contains only expectedVersion and changed field names, never profile values. The domain save and audit event share the atomic transaction coordinator; optional notifications are outbox rows in the same transaction.

This is a reusable service, not an HTTP route or full profile workflow. The application must inject the real authorization callback and Mongoose models. Photo consent, verification, Wali changes, media, review/publish lifecycle and frontend schema reconciliation remain separate workflows. No production endpoint is enabled.
