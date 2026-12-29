# Round756 — Developer Platform OAuth refresh rotation and reuse policy

**Date:** 29 December 2026  
**Status:** Pure refresh-rotation decision policy implemented and lifecycle-state consistency hardened; live token rotation and revocation are not implemented.

## Implemented

- Evaluates a previously hash-matched refresh-token record with strict tenant and OAuth-client binding.
- Rejects hash mismatch, wrong tenant/client, revoked, expired and not-yet-valid tokens.
- Permits rotation only for an active, unconsumed token and returns an explicit compare-and-swap contract bound to the expected token hash and rotation counter.
- Detects presentation of a previously consumed matching token as reuse and requires revocation of the entire token family.
- Preserves the existing scope set; no scope escalation is permitted.
- Rejects malformed/accessor-backed input and raw token values; only token hashes are accepted.
- Adds adversarial tests and recovery-governance CI coverage.

## Operational boundary and required next work

This policy does not look up tokens, mint credentials, atomically consume a refresh token, persist replacement credentials, revoke a family, authenticate an OAuth client, or return an OAuth token response. Its decisions are safe only when the caller has already authenticated the client and performed a tenant-scoped lookup by a cryptographic token hash.

Production implementation requires: a tenant/client/family-bound token-family schema; unique token-hash index; atomic transaction that consumes the old refresh token and persists the replacement access/refresh hashes; CAS on rotation counter and unconsumed state; transactionally revoke all family members on reuse; replay-safe response handling; client authentication and grant revalidation; scope intersection with current client/user grants; concurrency tests for simultaneous refresh requests and old-token reuse; audit evidence without raw tokens; retention/TTL handling; and end-to-end tests. Until these gates pass, Developer Platform OAuth token issuance/refresh/revocation remains non-operational and must not be exposed as a live endpoint.

## Round773 state-integrity correction

The evaluator now requires the persisted lifecycle status to agree with consumption/revocation timestamps. An active credential must be unconsumed and unrevoked; a consumed credential must carry a consumption timestamp; a revoked credential must carry a revocation timestamp. A consumed token may subsequently be revoked as part of family-wide reuse response, so the model now permits the combined consumed-plus-revoked evidence with final status `revoked`. Inconsistent combinations fail closed. This remains a pure policy/model validation change and does not implement transactional refresh execution.
