# Round770 — Developer Platform hash-only OAuth credential model

**Date:** 29 December 2026  
**Workstream:** Developer Platform issue #728  
**Status:** Tenant-isolated credential persistence schema and model guards; OAuth issuance and rotation remain inactive.

## Implemented

- Adds `server/models/DeveloperOAuthTokenCredential.ts` for one hash-only access or refresh credential per record.
- Binds each credential to tenant, OAuth client, token family, allowlisted scopes, issuance/expiry and lifecycle metadata.
- Adds unique tenant/token-hash index and tenant/client/family lookup indexes.
- Stores no raw bearer token, refresh token, signing key or secret value.
- Rejects invalid expiry order, access-token consumption/rotation, inconsistent consumed/revoked state and unapproved scope values.
- Retains expired/revoked credential evidence; intentionally no TTL index silently removes replay history.
- Blocks uncontrolled mutation, replacement, deletion, insertMany and bulk-write paths.
- Adds lifecycle retention registration and focused model guard coverage.

## Limits

This is not an OAuth token endpoint or working credential lifecycle. There is no authenticated token writer, atomic refresh-token compare-and-set, family-wide revocation service, token introspection, revocation endpoint, authenticated app-principal middleware, rate limiting or live MongoDB concurrency acceptance. The model blocks uncontrolled lifecycle mutation until a controlled transactional CAS service is implemented.

Raw credentials remain one-time in-memory response values under the existing Round753 policy and must never be persisted or logged. Production OAuth issuance remains disabled.

## Next acceptance gates

1. Implement transaction-bound issuance after successful one-time authorization-code redemption; persist only policy-generated hashes and metadata.
2. Implement refresh rotation with one-time CAS, family-wide revocation on reuse, idempotency and transactional audit.
3. Implement revocation/introspection endpoints and authenticated app-principal middleware.
4. Verify unique indexes, refresh races, replay/reuse, tenant/client binding and audit failure on a disposable MongoDB replica set.
5. Complete OAuth API, developer portal and sandbox E2E before any production credential enablement.

Production remains NO-GO.
