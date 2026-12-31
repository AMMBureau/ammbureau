# Round773 — Developer OAuth refresh credential state consistency

**Date:** 29 December 2026  
**Status:** Policy and model-validation correction; live refresh remains disabled.

The refresh decision policy now requires the explicit credential lifecycle status to agree with consumed/revoked timestamps. Active credentials must be unconsumed and unrevoked; consumed credentials require a consumption timestamp; revoked credentials require a revocation timestamp. A consumed token may subsequently be revoked during family-wide reuse response, with final status `revoked`.

Regression tests cover inconsistent states, consumed-token reuse and consumed-plus-revoked family evidence. Developer application CI includes the refresh policy suite.

No refresh endpoint, token lookup, credential minting, atomic CAS, family-revocation executor or raw-token persistence is added. OAuth issuance/refresh remains non-operational pending transactional runtime implementation and concurrency testing.


## Round819 supersession — refresh rotation service foundation (30 December 2026)

Round819 adds an injected refresh-rotation service and controlled credential-model CAS operations. The service hashes the presented refresh token, authenticates the client, revalidates current grant scopes, consumes a refresh credential using tenant/client/family/hash/rotation-counter/version CAS, persists a new access/refresh pair in the same family, and revokes all active family credentials on reuse or CAS race. Consumed credentials are retained as replay evidence. Model-level raw collection updates are restricted to session-bound static methods that require the current tenant context.

This is not a live OAuth endpoint. The service is not mounted behind an authenticated token route, and production client-authentication/current-scope adapters, real MongoDB replica-set concurrency tests, revocation endpoint, rate limiting, operational monitoring and runtime acceptance remain open. No raw token is persisted or written to audit. Production remains **NO-GO**. See [Round819](./ROUND819_DEVELOPER_OAUTH_REFRESH_ROTATION_SERVICE_2026-12-30.md).
