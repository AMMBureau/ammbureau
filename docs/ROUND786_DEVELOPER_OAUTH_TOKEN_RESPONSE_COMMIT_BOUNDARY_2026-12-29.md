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
