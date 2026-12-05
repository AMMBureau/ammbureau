# AMMB Round74 — MAC Demo-Data Lifecycle Hardening

Date: 2026-12-05
Repository: `AMMBureau/ammbureau`
Status: isolated source candidate; not merged into `main`; production remains NO-GO.

## Source baseline and lineage

Round74 is an incremental patch to the clean Round73 candidate. The complete recovery chain is:

1. Extract the exact Round20 source recovery archive.
2. Apply `ROUND72_SELECTIVE_SECURITY_TENANT_HARDENING.patch`.
3. Apply `ROUND73_MEMBER_DISCOVERY_PRIVACY_REMEDIATION.patch`.
4. Apply `ROUND74_MAC_DEMO_DATA_LIFECYCLE_HARDENING.patch`.

Do not apply Round74 directly to `main`, an unrelated branch, or an unverified source snapshot. Round20 and Iteration16 remain separate immutable recovery snapshots.

## Critical defects found

1. **Seed metadata was not reliably stamped.** The tenant middleware overwrites caller-supplied demo metadata from trusted AsyncLocalStorage context. The seed route passed `isDemoData` and `demoBatchId` in model payloads but did not run its writes in a batch-scoped tenant context. The middleware could therefore strip the batch tags.
2. **MAC controls were incomplete.** Seeding depended on a deployment environment variable; there was no persisted per-tenant MAC enable/disable control or global hide/show control.
3. **Cleanup inventory was a manually maintained list.** Newly added tenant-owned models could be omitted from batch counts and cleanup. Moderation evidence records and their encrypted files were not comprehensively covered.
4. **Cleanup audit handling was fail-open.** The shared audit helper catches and suppresses write errors. A cleanup route could proceed and report success without a durable audit record.
5. **Auth-token verification could undercount leftovers.** Counting tokens by looking up the batch's accounts after those accounts were deleted would miss orphaned tokens.

## Changes in Round74

- Added tenant-persisted `demoDataEnabled` and `demoDataVisible` settings.
- Added a step-up protected MAC settings endpoint and UI toggles for enabling/disabling generation and showing/hiding demo records. An explicit deployment-level `DEMO_DATA_ENABLED=false` remains a hard kill switch and cannot be overridden by a tenant MAC setting.
- Tenant query and aggregation middleware now exclude demo records when a tenant hides them. Only authenticated platform/tenant master administrators on dedicated MAC demo-data lifecycle endpoints receive the explicit visibility bypass.
- Wrapped seed writes in a server-created batch context, so tenant middleware stamps the batch ID and demo marker rather than trusting request/model payloads.
- Added strict seed-start and seed-completion audit records.
- Replaced the hand-maintained cleanup model list with schema-driven discovery of tenant-owned models that carry tenant/demo metadata; audit logs are intentionally excluded from destructive cleanup.
- Added deletion of encrypted moderation-evidence objects before deleting their metadata rows.
- Added strict cleanup-start audit before destructive work and strict cleanup-completion audit after verification. If the start audit cannot be persisted, deletion does not begin. If records remain, the endpoint returns `DEMO_CLEANUP_INCOMPLETE` rather than success.
- Captured original batch account IDs and verified auth-token leftovers against those IDs even after account deletion.
- Updated regression contracts for the new inventory and lifecycle semantics.

## Verification

- Applied the Round74 patch to a fresh copy of the Round73 clean candidate: `git apply --check` passed.
- `npm run test:offline`: **266 passed, 0 failed, 0 skipped** on the fresh extraction.
- Node syntax checks: **73 MJS files checked, 0 syntax errors**.
- TypeScript/TSX parser contract in the offline suite passed for the source tree.
- `git diff --check`: passed when generating the patch.

## Remaining blockers and limits

- `npm run build` still stops at `TS2688: Cannot find type definition file for 'vite/client'`.
- Runtime preflight remains **0/15 passed; 15 blocked**: project dependencies are absent, no dependency lockfile is present, Docker/Podman/mongod/mongosh/ClamAV are unavailable, and npm registry DNS returns `ECONNREFUSED`.
- No live MongoDB/Mongoose integration, HTTP/API test, browser E2E, evidence-store integration test, production build, deployment, erasure propagation, backup/restore, or production-data test was performed.
- New lifecycle behavior is source-contract tested only. Runtime semantics must be verified in a disposable tenant/database before production approval.
- This report and patch do not establish that the application source has been integrated into GitHub `main`.

## Patch artifact

`ROUND74_MAC_DEMO_DATA_LIFECYCLE_HARDENING.patch`
SHA-256: `18981420f27d019fd3cf52489f0bfa39cf6e78cacacb7ef019f2a8d850bcdf75`
Size: 48,163 bytes; 287 lines.

## Delivery boundary

The GitHub update associated with this round is documentation-only. The application-source patch remains an isolated recovery candidate until source provenance, dependency reproducibility, branch protection, and runtime verification are resolved. Production status remains NO-GO.
