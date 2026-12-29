# Round725 — Transactional member safety block service

- Status: implementation candidate; CI and route integration pending.
- Service: `server/memberSafetyBlockService.mjs`
- Tests: `server/memberSafetyBlockService.test.mjs`

The service implements tenant-scoped directed member block and unblock operations. It requires an injected authorization callback, confirms that the target account is active within the same tenant, rejects self-blocking, creates a unique directed block record, and requires the exact stored version before revocation. Domain mutation and append-only audit entry use the shared MongoDB transaction coordinator. Duplicate block and absent unblock requests are idempotent. Active-target validation is required when creating a block, but does not prevent revoking an existing block after the target account becomes inactive. Legacy block rows without the new version field fail closed for revocation until migrated; the service does not invent a version.

The new `projectDiscoverableMemberForViewer` projection wrapper applies the bilateral `areAccountsBlockedByRecords` policy before exposing consented discovery fields; malformed or cross-tenant block evidence denies projection. Other consumers—including introductions, messaging, media, notifications and search—must still invoke the same fail-closed policy. This service does not itself wire those gates into every consumer, send notifications, expose HTTP routes or implement report/moderation workflows. Those integration and replica-set acceptance tests remain required before production use.
