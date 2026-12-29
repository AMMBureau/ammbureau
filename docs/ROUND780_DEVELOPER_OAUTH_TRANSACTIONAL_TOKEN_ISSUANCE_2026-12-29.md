# Round780 — Developer OAuth transactional token issuance

**Date:** 29 December 2026  
**Status:** Service-level implementation candidate; route composition and runtime acceptance remain pending.

## Finding

The authorization-code redemption service validated client authentication, redirect URI and S256 PKCE, then atomically consumed the code and appended audit evidence. It deliberately stopped before token creation. The repository separately had an opaque token-pair minting policy and a hash-only credential model, but no transaction joining these parts.

## Changes

- After the tenant/client-bound authorization code passes client authentication, redirect URI, expiry and PKCE checks, consume it through the existing one-time compare-and-set operation.
- Mint a high-entropy opaque access/refresh pair using the existing bounded token policy.
- Persist exactly two credential records (access and refresh) with a shared token-family ID, tenant/client binding, allowlisted scopes and expiry metadata.
- Persist only domain-separated SHA-256 token hashes; raw token values are never included in MongoDB credential records or audit metadata.
- Save both credentials using the same MongoDB session as authorization-code consumption and the append-only audit record.
- Return the raw token pair only as the successful service result after the shared transaction helper commits.
- Fail closed when the credential model is unavailable; any credential-save failure aborts the transaction so code consumption and audit do not commit independently.
- Added tests for token shape, shared family, hash-only persistence, rollback on credential persistence failure and missing model dependencies.

## Security and operational boundaries

This is not yet a production-ready OAuth authorization server. The service still requires an authenticated HTTP token endpoint, registered-client authentication implementation, route-level rate limiting and abuse controls, refresh rotation/reuse family revocation runtime, access-token introspection, revocation, secret/key lifecycle integration, replica-set concurrency tests and end-to-end tests.

The refresh-token policy exists, but refresh token rotation and family-wide revocation are not implemented by this change. No JWT signing is introduced. The token pair is returned only to the caller of the service and must be sent over a correctly authenticated TLS endpoint; it must never be logged.

**Production remains NO-GO** until route composition, refresh/revocation runtime and all security/runtime acceptance gates pass.
