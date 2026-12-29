# Round752 — Developer Platform webhook replay-claim contract

**Date:** 29 December 2026  
**Status:** Pure claim and index contract implemented; durable atomic storage and event dispatch are not implemented.

## Implemented

- Builds a replay-claim record bound to tenant, provider, endpoint and provider event ID.
- Hashes raw request bytes with SHA-256; raw payload and signing key are not persisted in the claim object.
- Sets a bounded seven-day retention timestamp as a BSON-compatible JavaScript Date, as required by MongoDB TTL indexes.
- Defines a unique compound index over tenant/provider/endpoint/event identity and a TTL index on the Date-valued `expiresAt` field.
- Defines fail-closed dispatch eligibility: dispatch is permitted only after the persistence layer reports a successful first insert; duplicate-key results are rejected.
- Strictly validates identities, payload size, timestamps and result shape; rejects accessor properties and unknown fields.
- Adds unit tests and recovery-governance CI coverage.

## Required production integration

The persistence adapter must perform a single atomic insert against the unique compound index. Only the request that wins that insert may enqueue/dispatch the event, preferably through a transactional outbox in the same transaction. Duplicate-key errors must be classified narrowly; database outages, timeouts, schema errors and unknown failures must fail closed and must never be interpreted as first delivery. TTL cleanup is asynchronous and must not be treated as an exact-time replay boundary; retain a separate maximum delivery-age policy.

Before activation, add MongoDB replica-set concurrency tests (many simultaneous identical deliveries, same event IDs across tenants/providers/endpoints, process restart and transaction retry), durable outbox and worker idempotency, authenticated provider/client/tenant binding, MAC vault key rotation/revocation, audit evidence, dead-letter/retry controls and retention/privacy review. No live receiver, database write, queue publish or event dispatch is enabled by this policy.

## Current platform boundary

Round751 verifies raw-body HMAC signatures and bounded timestamps. Round752 defines replay identity and claim contract. Neither is a live webhook platform. OAuth token/session issuance, refresh rotation and revocation remain separate outstanding work.
