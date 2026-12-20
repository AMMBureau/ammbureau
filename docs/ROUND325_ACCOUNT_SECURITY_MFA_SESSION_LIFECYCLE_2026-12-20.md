# Round325 — account security, MFA and session lifecycle

**Date:** 20 December 2026  
**Canonical merge:** PR #289 at `4ef856f8c21cf170af70b6cffce2ca71bd24967a`  
**Release posture:** **NO-GO** — a pure account-security contract does not establish a live authentication service.

## 1. Verified implementation

PR #289 adds:
- `frontend/src/accountSecurityLifecycle.mjs`
- `frontend/src/accountSecurityLifecycle.test.mjs`

The contract covers:
- Session revocation by incrementing `sessionVersion`.
- Fresh step-up authentication with a ten-minute validity window.
- Privileged session revocation requiring verified administrator authorization and step-up.
- MFA enrollment only after pending-secret proof, encrypted-secret verification and an unexpired pending secret.
- One-time consumption of hashed recovery codes.
- Recovery-code rotation with uniqueness and reuse rejection.
- MFA disable only after an alternate factor is verified.
- Password-change session invalidation after the server confirms the password hash was updated.
- Tenant/account-owner scope and audit references.

No plaintext MFA secret or recovery code is stored by this helper; it accepts encrypted secret material and recovery-code hashes only.

## 2. CI evidence

PR-head workflows for final head `c7cc7eb9e5205c2033fcf55d93a9c6fee9cba81d` passed:
- Frontend navigation #50681147954.
- Frontend build/test #50681147978.
- Recovery governance #50681148005.

Post-merge workflows on main commit `4ef856f8c21cf170af70b6cffce2ca71bd24967a` passed:
- Frontend build/test #50681248610.
- Recovery governance #50681248642.

The frontend suite verified session revocation, expired step-up rejection, MFA proof requirements, pending-secret expiry, unique recovery hashes, single-use recovery codes, code rotation, alternate-factor requirements, privileged admin authorization and audit enforcement.

## 3. Runtime and security boundary

This is a pure state-machine contract. It does not implement:
- Password hashing or password verification.
- TOTP/passkey cryptography or device registration.
- KMS encryption/decryption or secure secret storage.
- JWT issuance, signing, reserved-claim enforcement or refresh-token rotation.
- Live session-store revocation or middleware comparison of JWT `sessionVersion` against trusted account state.
- MongoDB transactions, audit persistence or authenticated HTTP routes.

The server must perform cryptographic operations and derive all proof flags from trusted verifiers. It must compare session version on every authenticated request, commit security changes and audit atomically, and prevent browser-supplied proof/tenant/role flags from authorizing actions.

## 4. Remaining authentication work

1. Integrate the contract with authenticated server routes and Account/AuthToken models.
2. Implement secure TOTP setup/verification, recovery-code generation and one-time consumption with KMS-backed secret encryption.
3. Add passkey/WebAuthn registration, challenge verification, credential lifecycle and recovery.
4. Enforce JWT reserved claims and server-derived tenant/role/sessionVersion.
5. Revoke refresh tokens and server sessions on password change, MFA disable, compromise, suspension and admin revocation.
6. Add rate limits, credential-stuffing controls, recovery abuse monitoring, notifications and user alerts.
7. Test step-up freshness, concurrent recovery-code consumption, token replay, cross-tenant access, session revocation and account suspension in authenticated browser/API staging.

## 5. Production posture

Production remains **NO-GO**. Main branch protection remains disabled and requires repository administrator action. No secrets or member personal data are committed. The PR proves frontend lifecycle contracts and CI, not a live authentication service or production MFA/passkey deployment.
