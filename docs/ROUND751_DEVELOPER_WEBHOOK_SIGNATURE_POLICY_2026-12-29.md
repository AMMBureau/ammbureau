# Round751 — Developer Platform webhook signature policy

**Date:** 29 December 2026  
**Workstream:** Developer Platform / signed webhook ingress  
**Status:** Raw-body HMAC verification policy added; no webhook endpoint, vault integration or event delivery worker enabled.

## Change

- Verifies HMAC-SHA256 over the exact raw request bytes using a timestamp-prefixed canonical message.
- Uses constant-time signature comparison after strict 64-character lowercase hexadecimal validation.
- Binds the signature to an expected key identifier so key rotation can select the intended active key.
- Enforces a bounded timestamp tolerance (default 300 seconds; configurable maximum 900 seconds).
- Rejects stale/future timestamps, mismatched key IDs, modified payload bytes, malformed keys and oversized payloads.
- Rejects accessors/unknown fields and returns only an acceptance boolean plus a bounded reason code; never returns key material or payload content.
- Adds recovery-governance CI tests.

## Security boundary

The signing key is supplied by the caller and must be resolved from a write-only secret vault; this policy does not store or resolve keys. Signature validity alone does not prevent replay. The receiving service must atomically claim a tenant-scoped provider event ID in durable storage before dispatch, enforce delivery idempotency, and audit key selection/rotation without logging secrets or raw member payloads. The helper that creates signatures is for deterministic tests and trusted outbound signing only; production key access must remain inside a controlled vault-backed service.

## Remaining Developer Platform work

- Implement authenticated webhook ingress with strict provider/client/tenant binding.
- Add durable atomic replay and idempotency claims, bounded retries, dead-letter handling and delivery receipts.
- Connect key lookup/rotation/revocation to the MAC vault without exposing key values.
- Add event allowlists, payload schemas, per-client quotas, scope checks and audit events.
- Add integration tests for concurrent duplicate delivery, key rotation overlap, revocation and tenant isolation.
- Complete OAuth token/session issuance, refresh rotation and revocation separately; authorization-code redemption currently does not issue tokens.

No live webhook integration was activated. Production remains NO-GO.
