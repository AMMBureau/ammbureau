# Round725 — Transactional member safety block service

- Status: implementation candidate; CI and route integration pending.
- Service: `server/memberSafetyBlockService.mjs`
- Tests: `server/memberSafetyBlockService.test.mjs`

The service implements tenant-scoped directed member block and unblock operations. It requires an injected authorization callback, confirms that the target account is active within the same tenant, rejects self-blocking, creates a unique directed block record, and requires the exact stored version before revocation. Domain mutation and append-only audit entry use the shared MongoDB transaction coordinator. Duplicate block and absent unblock requests are idempotent.

The existing bilateral `areAccountsBlockedByRecords` policy remains the fail-closed gate for discovery, introductions, messaging and other account-to-account interactions. This service does not itself wire those gates into every consumer, send notifications, expose HTTP routes or implement report/moderation workflows. Those integration and replica-set acceptance tests remain required before production use.
