# Round561 — bilateral block multi-record evaluation remediation

**Date:** 24 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Merged main:** `2fbc36c68cc84e410454504ee826b3b1af161be1`

## Finding

The server bilateral block policy used an over-escaped numeric array-index expression. A valid array with more than one record could be rejected as malformed because index `1` and later indices did not match the expression. This produced unnecessary fail-closed denials when the records were unrelated to the member pair.

## Change

PR #560 corrects the numeric-index expression and adds regression tests for:
- Multiple unrelated same-tenant records.
- A matching block after an unrelated record.
- Bilateral direction symmetry.
- Existing malformed, sparse, accessor-backed, inherited and tenant-mismatch denial cases.

## Verification

All five exact-head checks passed before merge:
- Round118 and Round123 recovery artifact integrity.
- Recovery documentation invariants.
- Frontend build.
- Tenant isolation and privacy contract tests.
- Tenant query safety.

## Scope boundary

The policy remains a domain helper. It does not execute database queries, authenticate actors, enforce route-level authorization or prove every discovery/introduction/messaging/media/search/notification path calls it. The current Block model represents a block through record existence; this change does not invent a status or revocation field.

## Remaining programme status

The global AMMB research inventory remains the 18-domain programme and 16-track delivery plan documented in Round480 and subsequent research addenda. The frontend remains a preview shell pending recovered product-source reconciliation. Root/server bootstrap and reproducible whole-project build remain outstanding. Authentication, live tenant/API integration, messaging, billing, privacy execution, audit/outbox, MAC, MAD, AI/Telegram and operational acceptance remain incomplete or unverified. Main branch protection remains an administrator action.

All 97 requirements remain UNVERIFIED — NOT ACCEPTED. Production remains NO-GO.
