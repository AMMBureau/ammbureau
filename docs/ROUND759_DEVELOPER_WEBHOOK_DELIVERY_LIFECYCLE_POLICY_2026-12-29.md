# Round759 — Developer Platform webhook delivery lifecycle policy

**Date:** 29 December 2026  
**Status:** Pure worker lease/retry state-transition policy implemented; persistent outbox worker is not implemented.

## Implemented

- Defines queued, processing, retry-wait, delivered, dead-letter and cancelled states.
- Requires an atomic state/lease compare-and-swap for worker claims and transitions.
- Uses bounded worker leases and permits reclaim only after a lease expires.
- Applies bounded exponential retry backoff and a maximum attempt count.
- Distinguishes retryable and permanent failures; terminal states cannot be reactivated.
- Provides tenant-scoped delivery idempotency identity and prevents external dispatch before lease commit.
- Adds tests for initial claims, retry scheduling, attempt exhaustion, terminal outcomes and expired-lease reclaim.

## Operational boundary

This policy does not create or persist outbox records, claim leases in MongoDB, dispatch provider requests, sign outbound requests, record provider responses, or operate retry/dead-letter queues. It is not a live worker.

## Production gates

Implement a tenant-scoped outbox schema with unique delivery idempotency key and due-work indexes; atomically claim and renew leases with state/version CAS; persist attempt receipts and redacted response metadata; sign outbound payloads with rotated provider keys; make receiver delivery idempotent; add bounded retry jitter and dead-letter operator workflows; prove no duplicate side effects under replica-set concurrency and worker crash/restart; enforce tenant isolation and audit; and add end-to-end delivery tests. Live dispatch remains disabled until these gates pass.
