# Round489 — lifecycle deletion bypass protection

**Date:** 24 December 2026  
**Repository:** AMMBureau/ammbureau

## Audit finding

The six protected lifecycle models had append-only or state-transition protections, but the live-source audit showed that five of them did not explicitly block query and document deletion operations. An authorized caller could therefore potentially remove lifecycle evidence through Mongoose deletion APIs even when update and replacement middleware was protected.

## Candidate remediation

The candidate adds fail-closed Mongoose middleware for:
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

This is a candidate PR, not yet merged. It does not create an operational erasure workflow; protected records are not meant to be removed through ordinary CRUD. Legal retention and approved erasure must be handled through a separately designed, auditable and authorized process. All 97 requirements remain UNVERIFIED — NOT ACCEPTED. Production remains NO-GO.
