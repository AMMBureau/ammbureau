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
