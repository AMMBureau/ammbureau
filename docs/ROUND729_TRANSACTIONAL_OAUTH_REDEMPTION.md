# Round729 — Transactional developer OAuth authorization-code redemption

- Status: implementation candidate; CI and application integration acceptance pending.
- Service: `server/developerOAuthRedemptionService.mjs`
- Tests: `server/developerOAuthRedemptionService.test.mjs`

This increment connects client authentication, tenant-scoped code lookup, S256 PKCE validation and the model's one-time version-conditional consume operation inside the shared MongoDB transaction. The consumed code and append-only audit record commit together. The raw authorization code is SHA-256 hashed for lookup and is not written to audit metadata.

The service intentionally stops after successful code consumption. It returns the validated public scopes and an explicit `tokensIssued:false`; it does not mint access/refresh tokens, create a token session, expose credentials, or provide an OAuth HTTP endpoint.

## Remaining gates

1. Implement and independently review the client-authentication adapter (mTLS/private-key JWT/client-secret rotation as allowed by registered client policy) and authenticated OAuth route composition.
2. Persist token/session issuance only after committed one-time consumption, with audience, expiry, scope, rotation, revocation and replay protections.
3. Add replica-set two-request race tests proving exactly one successful consume, transaction retry/commit-failure tests, and full two-tenant OAuth E2E.
4. Validate redirect URI registration, PKCE policy, client registration/consent and developer application lifecycle end-to-end.
5. Wire rate limiting, abuse detection, key rotation and secret-vault integration.

This is not a complete OAuth authorization server and must not be exposed as one. Production remains NO-GO pending all security/runtime acceptance gates.
