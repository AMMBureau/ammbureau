# Round716 — Member, preference, data-rights and moderation concurrency

- Status: proposed; pending required CI
- Models: Member, NotificationPreference, DataRightsRequest and Report
- Policy: `server/lifecycleQueryUpdatePolicy.mjs`
- Tests: `server/lifecycleQueryUpdatePolicy.test.mjs`, `server/lifecycleVersionedModelGuards.test.mjs`

These models now use the `version` version key and Mongoose optimistic document concurrency. Lifecycle query updates and replacements are rejected, and bulk mutation entry points are blocked. Member profile, visibility, consent, verification and Wali fields are protected; notification preference mutations are protected; data-rights requests retain their independent reviewer/approver lifecycle checks; moderation report state, assignment and resolution fields are protected.

Services must load each record under trusted tenant and actor scope, validate the caller-observed version, mutate the loaded document and save it. This does not add authenticated API routes, a data-rights erasure executor, notification delivery, moderation workflow services or a durable audit/outbox transaction. Those remain explicit integration requirements.
