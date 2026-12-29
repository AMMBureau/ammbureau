# Round753 — Developer Platform opaque OAuth token credential policy

**Date:** 29 December 2026  
**Status:** Credential-generation and persistence-metadata policy implemented; authenticated token endpoint and durable token lifecycle are not implemented.

## Implemented

- Generates opaque access and refresh credentials from cryptographically secure random bytes (256-bit access entropy and 384-bit refresh entropy).
- Returns a one-time bearer token response shape with bounded lifetimes: access token 15 minutes by default and no longer than 15 minutes; refresh token 30 days by default and no longer than 30 days.
- Produces domain-separated SHA-256 hashes for persistence; raw token values are excluded from persistence metadata.
- Binds persistence metadata to tenant, client, token family, granted scopes and expiry.
- Enforces a strict allowlist of developer API scopes, rejects duplicates, unknown fields and accessor properties.
- Marks refresh rotation and reuse detection as required controls; JWT signing is explicitly disabled.

## Security boundary and next steps

This policy only creates credentials in process memory and persistence-safe metadata. It does not authenticate the OAuth client, validate authorization-code redemption, persist token records, issue HTTP responses, revoke tokens, rotate refresh tokens, detect refresh-token reuse, or create sessions. The existing authorization-code redemption service still reports `tokensIssued:false`; this helper must only be invoked after the code is atomically consumed and the client/tenant/grant is fully authorized.

Next implementation steps: add tenant-scoped access/refresh token models with unique hash indexes; implement a transaction-bound token issuance service that persists only hashes; add refresh rotation with one-time compare-and-swap, family-wide revocation on reuse, and audit evidence; implement authenticated `/oauth/token` and revocation endpoints; apply client authentication, redirect binding, scope intersection, rate limits, no-store headers, secret-safe logs and tenant isolation; add replica-set concurrency and end-to-end tests. Do not expose raw credentials in logs, audit metadata, analytics, exception messages or persistence.

No OAuth endpoint or live token issuance is activated. Production remains NO-GO.
