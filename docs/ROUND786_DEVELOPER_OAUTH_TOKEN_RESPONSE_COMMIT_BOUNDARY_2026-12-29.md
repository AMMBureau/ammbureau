# Round786 — Developer OAuth token response commit boundary

**Date:** 29 December 2026  
**Status:** Regression hardening.

## Finding

The authorization-code redemption service now mints an opaque access/refresh pair and persists only their domain-separated token hashes in the same tenant transaction as one-time code consumption and audit evidence. Its function documentation was stale and still described the pre-token-issuance behavior.

The existing tests covered credential persistence rollback, but did not explicitly exercise a failure at the transaction commit boundary after the callback had completed.

## Changes

- Correct the service contract comment: the raw token pair is returned only when the tenant transaction commits successfully.
- Extend the service test harness to simulate transaction commit failure.
- Assert the operation rejects, the transaction is not marked committed, abort handling occurs, and the session is ended.
- Retain the existing assertion that raw tokens are not persisted and authorization secrets are not copied into audit metadata.

## Security boundary

The in-memory test harness verifies the service's response boundary, not MongoDB replica-set rollback behavior. The service is still not a complete OAuth server: authenticated HTTP token endpoint, refresh-token atomic CAS rotation, family-wide revocation executor, introspection, revocation routes, rate limits and end-to-end acceptance remain outstanding.


## Round819 supersession — refresh rotation service foundation (30 December 2026)

Round819 adds an injected refresh-rotation service and controlled credential-model CAS operations. The service hashes the presented refresh token, authenticates the client, revalidates current grant scopes, consumes a refresh credential using tenant/client/family/hash/rotation-counter/version CAS, persists a new access/refresh pair in the same family, and revokes all active family credentials on reuse or CAS race. Consumed credentials are retained as replay evidence. Model-level raw collection updates are restricted to session-bound static methods that require the current tenant context.

This is not a live OAuth endpoint. The service is not mounted behind an authenticated token route, and production client-authentication/current-scope adapters, real MongoDB replica-set concurrency tests, revocation endpoint, rate limiting, operational monitoring and runtime acceptance remain open. No raw token is persisted or written to audit. Production remains **NO-GO**. See [Round819](./ROUND819_DEVELOPER_OAUTH_REFRESH_ROTATION_SERVICE_2026-12-30.md).
