# Round716 — Member, preference, data-rights and moderation concurrency

- Status at Round716 creation: proposed; current source/CI status superseded by Round823
- Models: Member, NotificationPreference, DataRightsRequest and Report
- Policy: `server/lifecycleQueryUpdatePolicy.mjs`
- Tests: `server/lifecycleQueryUpdatePolicy.test.mjs`, `server/lifecycleVersionedModelGuards.test.mjs`

These models now use the `version` version key and Mongoose optimistic document concurrency. Lifecycle query updates and replacements are rejected, and bulk mutation entry points are blocked. Member profile, visibility, consent, verification and Wali fields are protected; notification preference mutations are protected; data-rights requests retain their independent reviewer/approver lifecycle checks; moderation report state, assignment and resolution fields are protected.

Services must load each record under trusted tenant and actor scope, validate the caller-observed version, mutate the loaded document and save it. This Round716 scope statement is historical and is superseded in part: current data-rights request and erasure-preview services use the shared tenant transaction helper for selected domain/audit/outbox writes, and their service suites are included in CI. Authenticated API routes/workers, live notification delivery, moderation workflow services, export/erasure execution and replica-set acceptance remain explicit integration requirements.


## Round823 current-status reconciliation — 30 December 2026

The data-rights request service and transactional erasure-preview service now exist in canonical main and are covered by the audit/data-rights CI workflow. The request service commits selected lifecycle changes, append-only audit and subject notification outbox in one tenant transaction. The erasure service creates preview plans only. This does not add authenticated route/worker composition, live notification delivery, export/deletion/anonymization, backup propagation or production privacy acceptance.
