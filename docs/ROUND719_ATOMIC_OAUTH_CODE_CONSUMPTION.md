# Round719 — Atomic one-time Developer OAuth code consumption

- Status: proposed; pending CI.
- Model: `server/models/DeveloperAuthorizationCode.ts`
- Policy: `server/developerAuthorizationCodeConsumptionPolicy.mjs`
- Tests: `server/developerAuthorizationCodeConsumptionPolicy.test.mjs`

The new tenant-owned authorization-code model stores only a SHA-256 code hash, exact client and redirect binding, S256 PKCE challenge, granted scopes, expiry, status and consumption timestamp. A unique tenant/hash index prevents duplicate code-hash issuance within a tenant.

The only permitted query lifecycle mutation is an atomic `findOneAndUpdate` compare-and-set matching the exact code, tenant, client, redirect URI, hash, issued status, null consumption timestamp, unexpired date and expected version. The update changes status to consumed, records the timestamp and increments the version. The model static derives tenant identity from the authenticated AsyncLocalStorage tenant context; callers cannot supply a tenant override. Document saves cannot change consumption state, and other query/replacement/bulk/delete paths are blocked.

The existing PKCE redemption policy must be run before consumption. Tokens may only be issued after this atomic consume returns one matched document; no token issuance, client authentication, refresh-token storage, authorization endpoint or Developer Platform route is implemented here. This model does not itself prove application integration or production OAuth readiness.
