# Round489 — lifecycle deletion bypass protection

**Date:** 24 December 2026  
**Repository:** AMMBureau/ammbureau

## Audit finding

The six protected lifecycle models had append-only or state-transition protections, but the live-source audit showed that five of them did not explicitly block query and document deletion operations. An authorized caller could therefore potentially remove lifecycle evidence through Mongoose deletion APIs even when update and replacement middleware was protected.

## Merged remediation

Merged PR #518 adds fail-closed Mongoose middleware for:
- `deleteOne`
- `deleteMany`
- `findOneAndDelete`
- document-level `deleteOne`

Protected models:
- AuditLog (already had query/document delete protections)
- NotificationOutbox
- DataRightsRequest
- ErasureLegalHold
- ErasurePlan
- CrossBorderTransferAssessment

A recovery-governance regression test checks that query and document deletion guards are registered before each model is compiled.

## Scope and limitations

These are Mongoose model middleware protections. They do not prevent direct MongoDB collection/driver deletion, database administrator actions, external scripts, alternate model connections or other unreviewed persistence paths. The current repository does not yet include a live server dependency/runtime integration harness for these model operations. Disposable MongoDB tests and a complete direct-driver access audit remain necessary.

## Release posture

PR #518 is merged at `14f5e7b684f23895c6c46f73b39e0dc6a4cd92d6`; all five exact-head checks passed. It does not create an operational erasure workflow; protected records are not meant to be removed through ordinary CRUD. Legal retention and approved erasure must be handled through a separately designed, auditable and authorized process. All 97 requirements remain UNVERIFIED — NOT ACCEPTED. Production remains NO-GO.
