# Round762 — MAC secret approval evidence verification policy

**Date:** 29 December 2026  
**Status:** Pure fail-closed approval-evidence policy and tests added. This does not implement or enable vault access, provider injection or deployment.

## Implemented

- Requires an approved, unexpired, non-revoked evidence snapshot.
- Binds evidence to exact tenant, provider, secret reference and version, purpose, deployment and workload.
- Requires two distinct approver identities.
- Returns only an authorization decision and opaque evidence/nonce references; never secret material.
- Requires durable revocation lookup and atomic one-time nonce consumption from the integrating runtime.
- Rejects malformed records, unknown properties and accessor properties without invoking getters.

## Runtime obligations still outstanding

The caller must authenticate the evidence source and verify its integrity, perform an authoritative revocation lookup, atomically consume the nonce, enforce separation-of-duties policy, and create immutable access receipts. MAC must then resolve the vault reference through hardened KMS/HSM-backed storage, inject in memory into a restricted workload, redact all outputs and enforce one-time use. No raw secret read/export or provider deployment is enabled by this policy.
