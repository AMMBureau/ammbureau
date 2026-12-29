# Round760 — Developer Platform transactional webhook delivery outbox

**Date:** 29 December 2026  
**Status:** Transactional replay-claim + delivery-outbox persistence path implemented against injected Mongoose models; production provider worker remains unimplemented.

## Implemented

- Extends the tenant mutation transaction with an optional webhook delivery outbox insert, committed with the domain mutation and append-only audit record using the same MongoDB session.
- Adds strict allow-listed outbox record validation, tenant stamping, bounded attempts and valid due timestamps.
- Replay claim service now requires an opaque encrypted-payload reference and enqueues a delivery record in the same transaction as the unique replay claim.
- The outbox record stores a reference, not raw webhook body bytes. Replay claim stores only payload digest and event identity.
- Adds transaction tests proving outbox and claim/audit share one transaction and that outbox failure aborts the transaction.

## Required integration contract

The caller must verify provider signature and trusted endpoint-to-tenant mapping before invoking the service. It must stage the payload into an encrypted object store and pass a non-secret opaque payload reference. Payload staging failure must prevent claim acceptance; orphaned staged objects require bounded cleanup. The production model must enforce a unique tenant-scoped delivery ID and due-work indexes.

## Remaining production gates

1. Implement and verify the WebhookDeliveryOutbox Mongoose model and unique/due-work indexes.
2. Implement worker lease claim/renew/complete operations with atomic state/version compare-and-swap and expired-lease recovery.
3. Retrieve encrypted payloads through a restricted service identity; never expose raw payloads to logs or audit metadata.
4. Sign outbound requests, bind provider destination to trusted tenant configuration, and persist redacted attempt receipts.
5. Add retry jitter, dead-letter review/replay controls and provider key rotation/revocation.
6. Run replica-set duplicate/concurrency, crash/restart, two-tenant isolation and end-to-end delivery tests before enabling routes.
7. Verify encrypted object lifecycle, retention and orphan cleanup.

This change does not enable live provider delivery. No provider request is sent by the transaction service.
