# Round761 — Developer Platform webhook delivery worker contract

**Date:** 29 December 2026  
**Status:** A single-delivery worker orchestration contract and tests are implemented. Production persistence and provider transport adapters remain separate required work.

## Implemented

- Worker claims one due delivery through an injected repository contract; repository claim must atomically persist state, attempt count and a 60-second lease before returning.
- Loads payload only by tenant-scoped opaque reference through an injected restricted payload store.
- Calls a signing transport using provider and endpoint identifiers, never a caller-supplied URL. The transport is required to resolve a trusted destination, sign the request and enforce provider allow-lists.
- Completes or fails using tenant, delivery, lease-token and attempt-count compare-and-swap inputs.
- Applies the existing lifecycle policy for bounded retry/dead-letter state decisions and tenant-scoped idempotency keys.
- Tests cover no-work, successful dispatch, retryable and permanent failures, lease validation and destination boundary.

## Not yet production-ready

The worker is an orchestration contract, not a complete deployed worker. The following remain mandatory:

1. Implement the Mongoose outbox model and unique tenant/delivery plus due-work indexes.
2. Implement repository `claimDue`, `finish` and `fail` with atomic MongoDB state/lease/attempt compare-and-swap, including reclaim and process crash behavior.
3. Implement encrypted payload storage, tenant-bound object authorization, retention and orphan cleanup.
4. Implement provider registry, trusted endpoint resolution, request signing, timeout/response classification, key rotation and redacted receipts.
5. Add worker scheduling/concurrency controls, replica-set race tests, crash/restart tests and two-tenant isolation tests.
6. Enable provider routes only after staging acceptance and security review.

No live provider dispatch or production activation is enabled by this change.
