# AMMB Round 33 — Step-up Protection for Moderation Evidence Metadata

**Date:** 2 December 2026  
**Scope:** Isolated recovery candidate derived from Round32. No application source was merged into canonical `main`.

## Finding

Round32 introduced fail-closed audit events for successful evidence metadata listing and encrypted file downloads. The download endpoint already required recent step-up authentication, but the metadata-list endpoint required only authentication, permission and an administrator role. Metadata can reveal evidence filenames, descriptions, uploader identity and case associations.

## Remediation

- Added `requireStepUp` to `GET /api/admin/moderation/cases/:id/evidence`.
- Kept the existing `moderation.evidence.read` permission and `master_admin`/`admin` role gates.
- Extended the route-contract regression test to assert the metadata-list route requires step-up authentication.
- Updated the candidate API reference to distinguish fail-closed evidence-access audit writes from other best-effort audit workflows.

## Verification

- Full offline suite: **271 passed, 0 failed, 0 skipped**.
- Focused moderation evidence access audit tests: **3 passed, 0 failed**.
- JavaScript syntax check for the modified test file: passed.
- Runtime preflight: **0/15 passed; 15 blocked** (dependencies and lockfile missing, npm registry DNS `ECONNREFUSED`, Docker/Podman/MongoDB/ClamAV unavailable).
- Build: blocked by `TS2688: Cannot find type definition file for 'vite/client'`.

## Remaining limitations

- Live MongoDB/API verification of tenant and chapter authorization remains unavailable.
- A complete durable audit outbox for all audit event classes is not implemented; only sensitive evidence list/download audit writes are fail-closed.
- Full route-by-route authorization, backup/restore, scanner runtime and deployment verification remain release gates.

**Release decision: NO-GO.** This is a candidate-only patch; canonical `main` remains documentation-only with no recovered application source merged.
