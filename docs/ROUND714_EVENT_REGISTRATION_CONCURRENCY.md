# Round714 — Event registration optimistic concurrency

- Status: proposed; pending required CI
- Source: `frontend/src/eventAttendanceLifecycle.mjs`
- Tests: `frontend/src/eventAttendanceLifecycle.test.mjs`

New event registrations begin at version zero. Every cancellation, waitlist promotion, check-in and no-show transition requires the caller-observed version, rejects stale writes and increments exactly once on success. Seat capacity and waitlist promotion must still use serialized database transactions/atomic conditional updates; this pure helper cannot reserve capacity, guarantee unique registration idempotency, or establish attendance. The server must scope records to tenant/chapter/event, enforce eligibility, and commit audit/outbox evidence transactionally.
