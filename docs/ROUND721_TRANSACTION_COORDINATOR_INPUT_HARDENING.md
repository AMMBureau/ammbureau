# Round721 — Transaction coordinator input snapshot hardening

- Status: proposed; pending CI.
- Implementation: `server/tenantMutationTransaction.mjs`
- Tests: `server/tenantMutationTransaction.test.mjs`

The transaction coordinator now snapshots metadata and notification arrays from own enumerable data descriptors, validates dense bounded array shape, and avoids array index/length getters and overridden array methods. Sparse and accessor-backed arrays fail before a MongoDB session is opened. Proxy reflection failures are normalized to validation errors.

This is input-boundary hardening only. The application must still inject the trusted tenant context, execute all domain database writes with the supplied session, and keep external delivery outside the transaction.
