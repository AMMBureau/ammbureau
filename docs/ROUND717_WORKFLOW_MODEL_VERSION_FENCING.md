# Round717 — Appointment, moderation and family workflow concurrency

- Status: proposed; pending required CI
- Models: Appointment, ModerationCase, ModerationAppeal, WaliRelationship, NikahChecklist and MahrAgreement
- Policy: `server/lifecycleQueryUpdatePolicy.mjs`
- Tests: `server/workflowVersionedModelGuards.test.mjs`

All six models now use Mongoose's `version` version key and optimistic document concurrency. Protected lifecycle query updates, replacements and bulk mutation entry points are rejected. This covers appointment scheduling/decisions, moderation assignment/enforcement/appeal-token and SLA state, appeal decisions, Wali identity/consent/scopes, Nikah checklist tasks, and Mahr agreement terms/status.

The server must load each record within trusted tenant and actor scope, apply the validated lifecycle transition and save against the loaded version. This does not implement authenticated routes, transactional notifications, appointment conflict reservation, moderation worker leases, legal review/signing of Mahr agreements or durable audit/outbox transactions. No such operational capabilities are claimed.
