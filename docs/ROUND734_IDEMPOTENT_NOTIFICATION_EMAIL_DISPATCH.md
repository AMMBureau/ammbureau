# Round734 — idempotent notification email dispatch coordinator

## Change

Adds a coordinator that connects the existing tenant-scoped outbox transition service to injected message-loading and email-provider adapters. It claims a record with a cryptographically random lease token, loads a bounded plain-data message, sends with the immutable outbox idempotency key, and completes or fails the lease using the claimed version.

## Safety and recovery properties

- Requires explicit provider idempotency support before claiming work.
- Uses the same provider idempotency key across retries so a provider can suppress duplicate sends after a crash between send and completion.
- Sanitizes provider failures to a fixed error code; provider exception content is never copied into audit metadata or returned.
- Rejects malformed message data and accessor properties.
- Uses the existing transition service for tenant authorization, MongoDB transaction, lease checks, optimistic concurrency and audit.
- If delivery succeeds but completion cannot be committed, reports a reconciliation-required error rather than claiming success.

## Adapter contract and limits

The injected provider adapter must enforce durable idempotency for the supplied key. A boolean success response is required; ambiguous provider outcomes are treated as failure and retried with the same key. The message loader must resolve the recipient and message from a tenant-scoped outbox record. No SMTP/API credentials, provider SDK, route, scheduler, or runtime adapter is configured here. This is an integration coordinator, not evidence that external email delivery is active.

## Verification

Tests cover claim/send/complete ordering, provider failure redaction, completion failure, idempotency capability gating, malformed recipient and hostile accessor data. CI results are recorded after checks complete.


## Merge and CI evidence

- PR #999 merged to `main` at `3ff79e1e43620197e2b188b3eb9d32eea7255acd`.
- Final PR-head commit: `276f72aa41b8c43d1cc38c440b796929150ef718`.
- All four PR-head checks passed: frontend-build, tenant isolation/privacy contracts, recovery documentation invariants, and Round118/Round123 recovery artifact integrity.
- All four post-merge checks passed on the merge commit.
- The first PR-head frontend test run caught a test assertion indexing error in the failure-transition sequence; the assertion was corrected and the final head passed the full frontend suite.

## Remaining activation gates

The coordinator is merged code, not an active delivery system. A real provider adapter with durable idempotency, authenticated worker authorization, tenant-scoped message loading, secret-vault integration, scheduler/worker runtime, delivery monitoring, retry/dead-letter reconciliation and replica-set integration tests are still required. No emails are sent by this repository change alone.
