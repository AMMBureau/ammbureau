# Round488 — lifecycle bulk-write bypass protection

**Date:** 24 December 2026  
**Repository:** AMMBureau/ammbureau

## Finding

Mongoose 8.24.14 documentation lists `bulkWrite` model middleware as a supported middleware type, but the `Model.bulkWrite()` API page explicitly states that bulkWrite does not trigger middleware. Therefore model query hooks alone are not a complete guard for batch mutations. References: [Mongoose 8 middleware](https://mongoosejs.com/docs/8.x/docs/middleware.html) and [Mongoose 8 Model.bulkWrite](https://mongoosejs.com/docs/8.x/docs/api/model.html#Model.bulkWrite).

## Candidate changes

This PR adds schema static overrides for both `bulkWrite` and `bulkSave` to six lifecycle-protected models:
- AuditLog
- NotificationOutbox
- DataRightsRequest
- ErasureLegalHold
- ErasurePlan
- CrossBorderTransferAssessment

The overrides fail closed rather than allow batch writes to bypass append-only, lifecycle, consent or preview-only rules. A shared dependency-free policy and regression tests verify the denial behavior and assert that the overrides are registered before model compilation.

## Scope and limitations

This is an application-model boundary, not a database-level security boundary. It does not prevent direct MongoDB collection/driver writes, connection-level multi-model bulk writes, database administrator changes, external scripts or alternate model connections. It does not provide a transactional audit writer, notification worker or erasure executor. A disposable MongoDB integration test and review of all direct collection access are still required.

## Current release posture

These changes are proposed in a PR and are not yet merged. The 97-row requirement inventory remains UNVERIFIED — NOT ACCEPTED. Production remains NO-GO.
