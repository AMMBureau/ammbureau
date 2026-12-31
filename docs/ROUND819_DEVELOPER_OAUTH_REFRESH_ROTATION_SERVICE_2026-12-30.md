# Round819 — Developer OAuth refresh rotation service and controlled CAS

**Date:** 30 December 2026  
**Module:** Developer Platform / OAuth token lifecycle  
**Status:** injected service and controlled model operations with CI coverage; not mounted as a live OAuth endpoint.

## Implemented

- Exported `hashDeveloperOAuthToken(kind, rawToken)` from the token credential policy so lookup uses the exact domain-separated hash function used by token issuance. Access and refresh token formats are validated before hashing.
- Added `rotateDeveloperOAuthRefreshToken`, which authenticates the OAuth client, resolves the tenant/client/hash-bound refresh credential, evaluates the existing one-time refresh policy and checks that the original scopes remain authorized before consuming the token.
- Added tenant-scoped, session-bound `consumeOneTime` model CAS. It requires the current tenant context and filters by tenant, client, family, hash, active status, null consumed/revoked timestamps, rotation counter and document version.
- Added `revokeFamily` model operation. It revokes every active access/refresh credential in the same tenant/client/family using versioned raw-collection updates in the supplied transaction. It is bounded to 100 active credentials per family transaction; consumed refresh records are retained as replay evidence.
- A successful rotation consumes the old refresh credential and persists a new access/refresh pair with hash-only storage in the same family and incremented refresh rotation counter. Raw token values are returned only after transaction commit.
- A consumed-token replay or failed one-time CAS revokes active credentials in the family and returns no new token pair. Expired, unknown or scope-no-longer-authorized tokens are rejected without rotation.
- Added service tests for successful rotation, hash-only persistence, reuse revocation, CAS race revocation, expiry, current-scope authorization, client authentication, unknown token, transaction commit rollback and accessor-backed input rejection. The model guard suite checks the narrow static CAS methods and continued prohibition of generic update/delete/bulk paths.
- Extended the Developer application/OAuth CI workflow to run the new service suite.

## Security and evidence boundary

The model statics use raw collection operations to bypass generic Mongoose mutation hooks only for these narrow operations. They require a supplied transaction session and a matching `currentTenant()` context, validate exact inputs, apply tenant/client/family filters and use versioned compare-and-set. Family revocation is bounded and fails closed on any per-record CAS conflict.

The service is not mounted behind an authenticated OAuth token endpoint. Production implementations of `authorizeOAuthClient` and `authorizeRefreshScopes`, route composition, request rate limiting, token revocation/introspection endpoint, operational monitoring and real MongoDB replica-set/concurrency/write-concern acceptance remain outstanding. The service tests use in-memory fake models/transactions; model guard tests inspect the schema contract, not live MongoDB behavior.

No raw access or refresh token is persisted or included in audit metadata. No third-party app can use this service until an authenticated route and application composition root are implemented. Production remains **NO-GO**.