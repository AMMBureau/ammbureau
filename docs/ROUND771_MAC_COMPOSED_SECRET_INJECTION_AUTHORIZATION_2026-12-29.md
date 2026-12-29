# Round771 — MAC composed secret-injection authorization

**Date:** 29 December 2026  
**Workstream:** MAC provider-independent deployment control plane, issue #110  
**Status:** Pure authorization composition policy and dedicated CI; vault/service execution remains blocked.

## Implemented

- Adds `evaluateMacApprovedSecretInjection`, which composes the active secret-reference gate and the dual-approval evidence gate.
- Requires the approval evidence reference to match the secret reference's exact approval binding.
- Re-checks tenant, provider, secret reference/version, purpose, deployment and workload bindings through the constituent policies.
- Denies revoked, expired, pending, mismatched or purpose-substituted references/evidence.
- Returns only a scoped authorization decision and one-time-use/audit obligations; never returns secret material or performs a vault read, nonce consumption, provider call or remote action.
- Adds hostile-input, approval mismatch, revocation, expiry and secret non-disclosure tests.
- Adds dedicated GitHub Actions coverage for the composed policy and both constituent policies.

## Explicit non-implementation

This policy does not authenticate or retrieve durable approval records, query live revocation state, atomically consume the nonce, read the vault, inject a value, contact Vercel/Namecheap/Bluehost, write environment variables, create a release or produce a durable audit receipt. Callers must not treat this pure decision as completed approval consumption or deployment authorization.

Next MAC service work must authenticate principals, retrieve tenant-scoped approval and secret metadata, perform revocation lookup and one-time nonce consumption transactionally, request write-only vault injection through a provider adapter, and persist an immutable audit receipt before marking the release step complete. No raw secret may enter model context, logs, database fields or GitHub artifacts.

Production deployment remains NO-GO.
