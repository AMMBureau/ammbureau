# Round715 — Mongoose lifecycle version fencing

- Status: proposed; pending required CI
- Models: Introduction, VerificationCase, Chapter and Event
- Policy: `server/lifecycleQueryUpdatePolicy.mjs`
- Tests: `server/lifecycleVersionedModelGuards.test.mjs`

These four Mongoose schemas use the `version` version key with optimistic document concurrency. Document saves therefore detect stale versions and raise Mongoose's version conflict rather than silently overwriting another writer. Query updates to protected lifecycle fields are rejected; replacement and bulk mutation entry points are blocked so they cannot bypass the document lifecycle path.

Protected fields include introduction status/Wali decisions/consent/meeting state; verification status/reviewer/decision evidence; chapter active state; and event registrations/capacity/active state. Unrelated metadata query updates remain allowed.

This is model-level protection, not a completed service/API implementation. Authenticated routes must load by trusted tenant and record identity, compare the caller's expected version, apply the domain transition, and save with the loaded version. Event seat reservation and waitlist promotion still require a transaction or atomic capacity reservation. AuditLog and NotificationOutbox writes must be committed with the domain mutation in a MongoDB transaction on a supported replica set. No API, route, worker, or production workflow is claimed by this change.
