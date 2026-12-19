# AMMB canonical engineering record — security reconciliation and repository evidence

**Record date:** 2026-12-19  
**Repository:** `AMMBureau/ammbureau`  
**Purpose:** Preserve the latest implementation, verification, source-lineage, frontend, MAC, artifact and release-boundary facts in the repository so the project record is not dependent on ChatGPT conversation history.

## 1. Latest isolated candidate

A Round20-derived recovery candidate was updated with a selective port of compatible Round123/Iteration16 tenant-hardening controls. This is an isolated recovery candidate, not an integrated or released application.

Changes recorded:
- `server/tenantQuerySafety.mjs`: rejects dotted update paths that touch protected `tenantId`, `demoBatchId`, or `isDemoData` fields; rejects rename source/target paths touching those fields; continues rejecting update pipelines.
- `server/tenantContext.ts`: disables replacement updates on tenant-owned collections, because replacement writes can erase or overwrite server-owned ownership/demo metadata; server stamps tenant/demo metadata for upserts and inserts.
- `scripts/tenant-query-safety-tests.mjs`: regression coverage for dotted paths, rename targets and normal non-protected updates.
- `scripts/demo-data-safety-tests.mjs`: expectations updated for server-side metadata stamping.

This was a selective security port, not a wholesale Iteration16 overlay. Existing Round20 behavior and other security controls must continue to be reconciled against the exact parent/source lineage before integration.

## 2. Verification evidence and boundary

Latest reported verification on the candidate:
- Focused tenant-query safety suite: **11 passed**.
- Full `npm run test:offline`: **263 passed, 0 failed, 0 skipped**.
- Candidate archive was freshly extracted and the full offline suite independently rerun: **263 passed, 0 failed, 0 skipped**.

These are offline contract/security tests on the recovery candidate. They do not prove a successful dependency installation, production build, live API/database, browser E2E, external provider, deployment, backup/restore, or production operation.

## 3. Candidate archive identity

- Filename: `AMMB_round20_security_reconciliation_candidate_2026-12-19.zip`
- SHA-256: `cbd3715b7c634defd555a64e4427c8a150aeb7b7bfe84c609ca9cf3be3d95be1`
- A companion `.sha256` checksum file was generated.
- The archive is a recovery artifact and must be treated as untrusted until fetched from a canonical repository artifact location and independently hash-verified.

**Repository artifact status: NOT YET UPLOADED.** At the time of this record, the ZIP and checksum were generated in the working conversation/container, but the available GitHub connector operation used for repository changes supports UTF-8 text file creation/update, not binary archive upload or Git push from that container. A local download link or ChatGPT attachment is not a GitHub repository artifact. Do not claim the ZIP itself is in the repository. The archive must be transferred through an approved GitHub repository release/asset, Git LFS, or verified Git transport route, then downloaded from GitHub and SHA-256 checked against the value above. Do not place the ZIP as base64 in source documentation or commit secrets.

## 4. Build and dependency blocker

The production build remains blocked at TypeScript `TS2688`: cannot find type definition file for `vite/client`. Dependency installation did not complete successfully in the available environment. No genuine lockfile was produced, and no fabricated lockfile or fake `vite/client` shim was introduced.

Required next steps:
1. Restore access to an approved package registry.
2. Install exact dependencies from the selected package manifest.
3. Generate a genuine lockfile and commit it with the matching package manifest.
4. Run clean install, typecheck and production build from a fresh checkout.
5. Keep dependency and build results tied to an exact commit and environment.

## 5. Frontend branch audit — preview shell is not the full application

Recursive GitHub tree/blob inspection found that these three branches contain the same frontend file blobs:
- `frontend/round23-operationalisation-2026-12-13`
- `frontend/recovery-integration-bootstrap`
- `frontend/round165-source-comparison`

Their `frontend/src/App.tsx` is 9,483 bytes (blob `c9b31b516c5ed62df31b00362b233acf8b87b585`). They share the same foundation/preview shell; they are not three separate full application implementations.

The recovered Round23 candidate audit identifies a main `src/App.tsx` of approximately 102 KB and a matching Express/Mongoose backend, API/tenant helpers, models, scripts and deployment configuration. Its 15-page route inventory includes overview, profile, discovery, introductions, Wali, verification, reports, services, chapters, events, MAC, MAD, audit, platform administration and moderation.

Therefore:
- Keep the small frontend shell as a foundation only where useful.
- Do not call it the complete AMMB frontend.
- Transfer frontend and matching backend/API contracts as one reconciled source lineage.
- Complete route/API/permission/test traceability against the authoritative 97 requirements and 26 workstreams.
- Keep all missing approved workflows visible; do not infer that the 15 current routes exhaust requirements.

The detailed branch comparison is recorded in `docs/ROUND182_GITHUB_FRONTEND_BRANCH_CONTENT_AUDIT_2026-12-19.md` on the frontend operationalisation branch.

## 6. Source recovery and integration status

Canonical `main` remains recovery/governance-focused and does not yet contain the complete integrated application tree. The Round20/Round23/Iteration16 candidates and historical patches remain separate source lineages. Some exact patches exist, while exact Round24–30 and Round72–76 payloads and the Round30 source archive remain missing. Round123 patch content is preserved in the recovery branch but must only be replayed against its exact declared parent.

The isolated candidate has not yet been transferred into a dedicated GitHub application integration branch. The current record does not claim that candidate code is committed, merged, deployed, or live.

Required integration protocol:
1. Preserve immutable source archive, byte length, SHA-256, branch/commit and declared parent.
2. Verify exact parent tree/hash before applying any patch.
3. Apply to a fresh copy; verify patch applicability and changed-file manifest.
4. Review overlapping security, tenant, MFA, moderation, audit, privacy, worker and migration semantics.
5. Run the full offline suite and focused security suites.
6. Transfer source through a verified route; fetch it back from GitHub and compare hashes.
7. Open a draft PR with complete source provenance and acceptance evidence.
8. Require clean dependency installation, build, live disposable API/database and browser acceptance before promotion.

## 7. MAC deployment control plane

The MAC provider-independent deployment-control-plane architecture is documented in `docs/architecture/MAC_PROVIDER_INDEPENDENT_DEPLOYMENT_CONTROL_PLANE.md`, with source lineage and payload gates in the MAC recovery registers.

Target scope includes:
- provider catalogue and capability-aware adapters for Vercel, Namecheap, Bluehost and future providers;
- separation of registrar/DNS from compute/runtime capabilities;
- deployment registry and environment registry;
- encrypted secret vault and write-only secret handling;
- environment synchronization and drift detection;
- deterministic dry-run plans while providers are disconnected;
- approval-gated release orchestration, health verification and rollback;
- backup/restore records and audit trail;
- demo-data lifecycle (enable, hide, inventory and cleanup);
- support for provider-independent development before credentials/accounts are connected.

No live MAC vault, provider adapter, environment sync, release orchestration, or deployment lifecycle is certified operational by this record. Initial bootstrap secrets must be provisioned outside the vault they unlock. No credentials, connection strings, tokens, private personal data or production secret values belong in this repository.

## 8. GitHub records updated in this workstream

- Issue #91: source recovery and reconciliation; updated with the selective tenant hardening, tests, archive checksum and integration boundary.
- Issue #54: Iteration16 security-control drift; updated with the selective tenant-hardening details and test evidence.
- PR #85: remains draft; its description explicitly distinguishes the shared preview shell from the recovered full application.
- PR #109: MAC provider-independent architecture remains draft; architecture/evidence is not a claim of operational implementation.
- Issue #110: tracks implementation of the MAC provider-independent deployment control plane.

## 9. Release and production decision

**Production: NO-GO.**

Do not promote until all applicable gates pass on one exact integrated commit:
- complete reconciled frontend and backend source present in GitHub;
- genuine reproducible dependency installation and clean production build;
- authentication, MFA, authorization and tenant-isolation runtime tests;
- privacy, consent, erasure, moderation and audit integrity acceptance;
- secure evidence/media handling where enabled;
- notifications and external integrations verified;
- browser E2E for all authorized roles and responsive/accessibility acceptance;
- MAC vault, provider adapters, environment synchronization and release lifecycle tested;
- staging deployment, monitoring, rollback and backup/restore drill verified.

## 10. Repository-of-record rule

All project requirements, decisions, architecture, source provenance, implementation status, test results, security findings, deployment procedures and release evidence must be recorded in this repository. Update the relevant issue/PR and durable document whenever a material project state changes. Never store secrets or private personal data here. If an artifact cannot yet be uploaded, explicitly record its identity, checksum, current location/status and the exact transfer gate—never imply that a local file is already a repository artifact.


## 11. Round186/187 update — tenant source merge and archive correction

- PR #87 merged the tenant-isolation source foundation into canonical `main` at `c30d32d6ea84f1228d2a516a493324ee7bea7947`. The merge includes tenant middleware, tenant-owned Mongoose model plugin registrations and the Round186 tenant/demo ownership protections. Current-head tenant query/model registration CI passed **19/19**.
- Round186 isolated candidate also hardens Mongoose `save` and `insertMany` paths: demo ownership is derived from tenant scope, normal-tenant caller-supplied demo tags are removed, and existing records cannot mutate demo ownership metadata.
- A later supplied archive file was truncated (48,392 bytes) and failed ZIP integrity; it is rejected. The complete candidate was rebuilt from the preserved workspace and verified as a 250-file ZIP, 1,367,617 bytes, SHA-256 `f8b76324127c5335fde9975d7928fe36f0f3b868ad635d21391616f7f30ed137`.
- Fresh offline suite: **266 passed, 0 failed, 0 skipped**. Fresh build attempt remains blocked at `TS2688` because `vite/client` definitions are unavailable. No fake shim or lockfile was created.
- Round187 archive correction report, corrected Round186 manifest, checksum sidecar, README, index and continuity records are committed on `main`. The binary ZIP is not in GitHub; only the source patch, manifest, reports and checksum are.
- The merged tenant source foundation is not the complete AMMB application. Root dependency manifests, full application bootstrap/routes/services, complete frontend and matching API integration remain absent. PR #88 is divergent and must not be merged as-is; PRs #85/#109 remain drafts.
- MAC secret vault/provider adapters, live environment sync, release orchestration, autonomous-agent lifecycle, authenticated staging, browser E2E and backup/restore remain unverified. Production remains **NO-GO**.
