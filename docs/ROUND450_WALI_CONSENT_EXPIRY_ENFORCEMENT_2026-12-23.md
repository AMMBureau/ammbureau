# Round450 — Wali consent expiry enforcement in authorization checks — 23 December 2026

## Finding

The Wali invitation lifecycle required an expiry when an invitation was sent and checked the deadline when the invitee accepted. However, `hasWaliConsent` only checked that the invitation status was `accepted` and that the requested scope was present. A stale accepted record could therefore continue granting Wali/family authority after its recorded expiry.

## Change

- `hasWaliConsent(record, requestedScope, now)` now requires a valid recorded `expiresAt`.
- Consent is false at or after the expiry instant.
- Missing or malformed expiry evidence fails closed.
- The optional `now` argument makes expiry behavior deterministic in tests.
- Regression tests cover valid, expired, malformed and missing expiry evidence.

## Security boundary

This is a frontend/domain policy contract, not an authorization boundary. Every backend route and worker consuming Wali authority must load the tenant-scoped persisted consent record and enforce the same expiry check using trusted server time. Revocation must propagate to cached grants, queued work, notifications and any downstream processors. The change does not establish identity, guardianship, relationship or religious authority.

## Validation

The frontend navigation/build/test and recovery-governance workflows are triggered for the PR head. Their results must be checked before merge. Production remains NO-GO until backend enforcement and authenticated end-to-end acceptance are demonstrated.
