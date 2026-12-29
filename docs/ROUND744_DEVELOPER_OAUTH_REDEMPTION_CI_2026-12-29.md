# Round744 — Developer Platform OAuth redemption CI coverage

**Date:** 29 December 2026  
**Workstream:** Developer Platform; issue #728  
**Status:** Existing OAuth policy and transactional redemption suites added to recovery-governance CI.

## Change

The recovery-governance workflow now executes the existing four suites together:
- `developerOAuthPkcePolicy.test.mjs` — strict S256 PKCE authorization-request validation.
- `developerAuthorizationCodePolicy.test.mjs` — client, tenant, redirect, expiry, scope and verifier binding.
- `developerAuthorizationCodeConsumptionPolicy.test.mjs` — exact versioned compare-and-set consumption and query safety.
- `developerOAuthRedemptionService.test.mjs` — client authentication hook, tenant-scoped lookup, one-time consume and transactional audit behavior.

This closes a test-automation gap for the Round729 OAuth redemption service and its underlying policy chain.

## Boundary

The service intentionally consumes the authorization code and commits audit evidence but returns `tokensIssued: false`. It is not a complete OAuth authorization server. Token/session issuance, refresh-token rotation, revocation, client lifecycle/secret vault integration, authenticated HTTP routes, replica-set race tests and full two-tenant E2E remain outstanding. No production credentials or OAuth tokens are created by CI.
