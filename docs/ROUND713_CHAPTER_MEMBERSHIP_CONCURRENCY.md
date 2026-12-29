# Round713 — Chapter membership optimistic concurrency

- Status: proposed; pending required CI
- Source: `frontend/src/chapterMembershipLifecycle.mjs`
- Tests: `frontend/src/chapterMembershipLifecycle.test.mjs`

Chapter membership invitations begin at version zero. Every accept, decline, suspend, reinstate, leave or revoke transition requires the caller-observed version, rejects stale writes and increments exactly once on success. The API must atomically compare-and-set tenant, chapter, member and version; enforce invitation uniqueness and eligibility; persist consent and audit evidence transactionally. This pure policy does not provide durable storage, authorization or invitation delivery.
