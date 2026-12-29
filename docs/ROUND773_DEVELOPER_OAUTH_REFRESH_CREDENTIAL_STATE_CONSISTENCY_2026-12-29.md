# Round773 — Developer OAuth refresh credential state consistency

**Date:** 29 December 2026  
**Status:** Policy and model-validation correction; live refresh remains disabled.

## Finding and correction

The refresh decision policy previously inferred credential lifecycle from timestamps without requiring the model's explicit `status` field to agree. That could permit an inconsistent record (for example, `status: revoked` with no revocation timestamp) to reach a rotation decision.

The evaluator now requires `status` to be one of `active`, `consumed`, or `revoked`, and enforces:
- active: no consumed or revoked timestamp;
- consumed: consumed timestamp present and no revoked timestamp;
- revoked: revocation timestamp present.

A consumed refresh token may later be revoked as part of family-wide reuse response. The Mongoose model now permits that valid combined evidence with final status `revoked`, while continuing to reject inconsistent combinations.

## Verification

Regression tests cover inconsistent status/timestamp pairs, consumed-token reuse, and consumed-plus-revoked family evidence. Developer application CI now includes the refresh policy tests and fixes a malformed path-filter entry that previously combined two filenames into one string.

## Boundary

No refresh endpoint, token lookup, credential minting, atomic CAS, family-revocation executor or raw-token persistence is added. OAuth issuance/refresh remains non-operational pending transactional runtime implementation and concurrency testing.
