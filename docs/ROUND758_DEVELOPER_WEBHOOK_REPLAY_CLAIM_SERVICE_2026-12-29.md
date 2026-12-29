# Round758 — Developer Platform transactional webhook replay claim service

**Date:** 29 December 2026  
**Status:** Transactional claim service implemented with injected Mongo/Mongoose dependencies; live provider route and production index verification remain outstanding.

## Implemented

- Accepts a tenant scope, provider, endpoint, event identity, receive timestamp and bounded raw request body.
- Builds a SHA-256 digest and persists only the digest and replay metadata; raw body bytes are not stored in the claim record or audit metadata.
- Inserts the replay claim and append-only audit event in the shared tenant mutation transaction.
- Uses the tenant/provider/endpoint/event unique index as the concurrency arbiter; no read-before-write decision is used.
- Treats duplicate-key races as duplicate deliveries only after a tenant-scoped lookup and digest equality check; a changed payload under the same event identity is rejected as a collision.
- Adds tests for first delivery, duplicates, payload collision and oversized input.

## Operational boundary

The service must be called only after provider signature verification and trusted endpoint-to-tenant resolution. It does not verify signatures, resolve trusted provider identities, dispatch webhook jobs, implement an outbox worker, retry delivery, or manage dead letters. It requires the unique compound index and TTL index defined by the replay-claim policy to be deployed and verified before activation. The route must not acknowledge a delivery as accepted before the transaction commits.

## Remaining production gates

1. Verify deployed indexes and tenant ownership with live-like migration preflight.
2. Wire authenticated provider routes to trusted endpoint resolution and signature verification.
3. Add a transactionally written dispatch outbox record in the same claim transaction, then implement idempotent workers, retry and dead-letter handling.
4. Add replica-set concurrency tests for simultaneous duplicate deliveries and tenant isolation tests across two tenants.
5. Add provider key rotation/revocation, audit retention and operational monitoring.
6. Verify the endpoint returns success only after claim+outbox commit and never logs raw payloads or credentials.
