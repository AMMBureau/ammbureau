# Round 51 — demo batch cleanup completeness audit (4 December 2026)

## Offline verification rerun

Ran `npm run test:offline` from the preserved Round20 candidate workspace:

- Tests: **244 passed**
- Failures: **0**
- Skipped: **0**
- Duration: approximately 3.6 seconds

These are source-level offline contract tests. They do not require or prove a running MongoDB/API, object storage, malware scanner or browser.

## Cleanup inventory comparison

Static inventory found 25 tenant-owned Mongoose models in the candidate. The demo cleanup registry includes 17 models; AuthToken is counted and deleted separately. The following seven tenant-owned models are neither in that registry nor separately purged:

- `ModerationCase`
- `ModerationEvidence`
- `ModerationAppeal`
- `ErasureLegalHold`
- `ErasurePlan`
- `ErasureReceipt`
- `AuditLog`

This does not mean every omitted model should be blindly deleted. Audit, legal-hold and safeguarding records may require retention. The defect is that the cleanup policy does not explicitly inventory and classify them. Moderation evidence also has external encrypted storage artifacts, so deleting a database row alone would not prove file removal.

The tenant plugin auto-tags documents created inside a demo-account batch context. That makes a complete model/storage inventory necessary: any supported workflow may create a tagged document outside the current 17-model registry.

## Cleanup audit reliability

The shared `audit()` helper catches `AuditLog.create` errors and logs a warning rather than propagating failure. The demo deletion route awaits this helper and then returns a response stating that the cleanup audit was retained. If audit persistence fails, the route can still report successful cleanup without a durable audit receipt.

## Required remediation

1. Create one authoritative inventory of all tenant-owned models and external storage artifacts reachable from demo-account workflows.
2. Explicitly classify every model/artifact as delete, retain-with-approved-policy, or not demo-generatable, with rationale and tests.
3. Handle encrypted moderation evidence objects, quarantine records and storage deletion receipts.
4. Retain audit/legal/safeguarding records only under an explicit retention policy, with minimized references as appropriate.
5. Make cleanup audit persistence fail closed or use a durable transactional/outbox receipt. Never claim retention without confirmed persistence.
6. Test representative demo-created records across every supported workflow; verify zero remaining deletable tagged records, no orphaned files, explicit retained-record inventory and durable receipt.
7. Test partial failure, retry/idempotency, tenant isolation and non-demo data protection.

## Tracking

Created [GitHub issue #4 — Demo batch cleanup must cover all generated records and fail closed on audit errors](https://github.com/AMMBureau/ammbureau/issues/4).

## Release impact

The Round20 candidate's offline suite passes, but cleanup completeness is not proven. Round50's MAC runtime toggle/hide gaps remain open in issue #3. No source application code is integrated into `main`; production remains **NO-GO**.
