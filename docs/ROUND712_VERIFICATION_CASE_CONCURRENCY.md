# Round712 — Verification case optimistic concurrency

- Status: proposed; pending required CI
- Source: `frontend/src/verificationCaseLifecycle.mjs`
- Tests: `frontend/src/verificationCaseLifecycle.test.mjs`

Every verification-case transition requires the version read by the caller, rejects stale versions, and increments exactly once on success. This covers review assignment, information requests, evidence resubmission, approval/rejection, appeals and expiry. The server must atomically compare-and-set tenant, case identity and version, preserve independent appeal review, store only opaque evidence references in this policy, and commit durable audit/outbox evidence with the mutation. This pure lifecycle helper does not provide identity-document storage, encryption, vendor verification, durable persistence or authorization.
