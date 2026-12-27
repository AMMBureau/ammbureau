# Round624 — account-security timestamp integrity

**Date:** 27 December 2026  
**Repository:** AMMBureau/ammbureau  
**Merged PR:** [#831](https://github.com/AMMBureau/ammbureau/pull/831)  
**Merge commit:** `c416b7145a2fb490010c8832b5fc4834c0a40d1f`

## Change delivered

The canonical account-security lifecycle helper now rejects noncanonical timestamp representations at two security boundaries:

1. Step-up verification time must round-trip exactly to canonical UTC ISO format before freshness checks.
2. Pending MFA secret expiry must also round-trip exactly to canonical UTC ISO format before expiration comparison.

Regression tests cover impossible normalized calendar dates, omitted milliseconds, timezone-offset variants and locale-formatted step-up strings, plus invalid pending-secret expiry forms. The check rejects ambiguous representations instead of silently normalizing them.

## Verification

Exact PR-head checks passed for `5bf69c1eaabae9c1f779f0fd4b20c55c5d68686e`:
- Frontend build and contract tests — run `52161942371`.
- Frontend navigation tests — run `52161942419`.
- Recovery governance — run `52161942379`, including recovery documentation invariants, Round118/Round123 artifact integrity and tenant/privacy contract suite.

PR #831 was merged by squash at `c416b7145a2fb490010c8832b5fc4834c0a40d1f`. Post-merge workflows were queued for verification at report preparation; their results must be checked separately. Stale PR #827 was closed as superseded; its diverged branch was not merged.

## Scope boundary

This is a pure frontend-workspace account-security lifecycle contract. It does not implement TOTP/passkey cryptography, authenticated API routes, durable server-side session revocation, KMS integration, production MFA enrollment, or live MongoDB/browser acceptance. The full application remains unintegrated and production remains **NO-GO**.

