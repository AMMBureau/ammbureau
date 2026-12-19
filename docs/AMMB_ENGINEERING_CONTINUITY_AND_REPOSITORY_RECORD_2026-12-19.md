# AMMB engineering continuity and repository record

Date: 2026-12-19
Scope: whole-project frontend, Round20/Iteration16/Round23 reconciliation, security candidate, MAC recovery, GitHub integration and release gates.

## Canonical repository rule

This repository is the canonical project record. Requirements, architecture, decisions, recovery evidence, source lineage, test results, deployment procedures and status changes must be committed here. Never commit credentials, private personal data, access tokens, database URIs, encryption keys or populated secrets. Store secret values only in an approved vault/MAC secret manager.

## Latest isolated candidate security work

- Candidate lineage: Round20-derived recovery candidate, with selective compatible Round123/Iteration16 tenant hardening. This is not a wholesale Iteration16 overlay.
- `server/tenantQuerySafety.mjs` rejects dotted update paths that touch `tenantId`, `demoBatchId` or `isDemoData`, including `$set`, `$unset` and rename targets.
- `server/tenantContext.ts` disables replacement writes on tenant-owned collections to prevent replacement documents from erasing or overwriting server-owned ownership/demo metadata.
- Existing Round20 aggregation, demo query and tenant protections are preserved.
- Focused tenant tests: 11 passed.
- Full offline suite: 263 passed, 0 failed, 0 skipped.
- Fresh extraction of the packaged candidate and independent rerun: 263 passed, 0 failed, 0 skipped.
- Candidate archive SHA-256: `cbd3715b7c634defd555a64e4427c8a150aeb7b7bfe84c609ca9cf3be3d95be1`.
- The ZIP and checksum are currently verified local artifacts, not yet committed as repository binary assets. Do not claim otherwise.
- `npm run build` remains blocked by TypeScript `TS2688` because `vite/client` definitions are unavailable. Dependency installation did not complete; no fabricated lockfile or shim was created.

## Frontend branch audit

Branches inspected: `frontend/round23-operationalisation-2026-12-13`, `frontend/recovery-integration-bootstrap`, and `frontend/round165-source-comparison`.

All three branches have identical frontend blob hashes. Their `frontend/src/App.tsx` is 9,483 bytes, a preview/foundation shell. The recovered Round23 candidate has an approximately 102 KB `src/App.tsx` and includes its matching Express/Mongoose backend, API/tenant helpers, models, scripts and deployment configuration. These branches are not three separate full implementations and must not be merged as the complete AMMB application.

Detailed audit: `docs/ROUND182_GITHUB_FRONTEND_BRANCH_CONTENT_AUDIT_2026-12-19.md`.

## Source recovery facts and constraints

- Canonical `main` remains documentation/recovery focused and does not contain the complete integrated application source tree.
- The Round23 candidate archive SHA-256 is `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.
- The Round20/Iteration16 semantic comparison remains incomplete across divergent files. Do not wholesale replace Round20 with Iteration16.
- Round123 patch exact blob SHA: `65dd39c0e7a0cb53684dcebfe0845155a4bd283a`. It must only be replayed against its exact declared parent; the selective tenant-hardening port described above was separately tested in the Round20-derived candidate.
- Round118 lifecycle patch payload is preserved, but Round72-76 exact patch bytes remain missing. Round118 is not proof of Round72-76 replay.
- Round30 source candidate archive and exact Round24-25 patch ZIPs remain missing; Round26-30 complete sequential payload chain is not recovered.
- Round42 vault report describes a candidate design, not independently recovered complete executable vault source or live runtime proof.
- Round84 governance requires bootstrap secrets to be provisioned outside the database-backed vault they unlock.

## MAC implementation requirements

MAC must become the provider-independent deployment control plane for Vercel, Namecheap, Bluehost and future providers. Registrar/DNS capability must be distinct from compute/runtime hosting capability. Provider accounts and credentials may remain disconnected during development.

Required modules: provider catalogue and adapters; provider connections; environment registry; deployment registry; typed configuration; encrypted secret vault; infrastructure planner; release orchestration; DNS/domains; backup/restore; audit/policy; demo-data lifecycle; operations and alerts.

Disconnected-provider mode may create targets, configure non-secret settings, validate compatibility, create deterministic dry-run plans and export redacted checklists. It must not pretend remote provisioning, DNS changes, artifact uploads, deployment, status, rollback or deletion have occurred.

Secrets must never appear in GitHub, source code, browser storage, URLs, logs, audit payloads or exports. Environment sync must be server-side, approved, idempotent, redacted and blocked for disconnected or unverified providers. No Vercel/Namecheap/Bluehost adapter, vault provisioning or live environment synchronization is currently certified operational.

## Current GitHub records

- PR #85: frontend foundation/preview shell; remains draft and must not be represented as the full application.
- PR #109: MAC provider-independent deployment-control-plane architecture; remains draft and unmerged.
- Issue #91: source recovery and reconciliation.
- Issue #54: Iteration16 security-control drift.
- Issue #110: MAC provider-independent deployment-control-plane implementation.

## Whole-project operational acceptance

Every one of the authoritative 97 requirements and 26 workstreams must map to source files, route/component, API contract, authorization/tenant policy, tests, and evidence. A screen, route, mocked API, offline test or documentation item alone is not operational acceptance.

Required gates: exact source provenance; complete frontend and matching backend/API integration; genuine reproducible dependency installation and lockfile; TypeScript and production builds; disposable MongoDB/API integration; authenticated browser E2E for all roles; tenant-isolation negative tests; MFA/session/CSRF tests; privacy/erasure and backup propagation; moderation/evidence workflows; notification delivery; MAC demo-data lifecycle; accessibility/localization/responsive tests; deployment health, monitoring, rollback and backup-restore drills.

## Status and release decision

| Area | Status |
|---|---|
| Isolated Round20-derived offline candidate | 263 tests pass |
| Complete application on canonical main | Not integrated |
| Semantic reconciliation of all divergent Round20/Iteration16 files | Incomplete |
| Dependency-backed frontend/backend build | Blocked |
| Browser E2E and live API/database | Not verified |
| MAC vault and provider adapters | Not verified operational |
| Live authenticated deployment and recovery | Not verified |
| Production | NO-GO |

## Next actions

1. Complete semantic review of every divergent Round20/Iteration16 file and preserve security and product behavior.
2. Recover missing source/payloads or record immutable evidence that they are unavailable; never invent patches.
3. Transfer the complete candidate and provenance manifest into a dedicated integration branch; fetch it back and verify hashes.
4. Reconcile all 97 requirements and 26 workstreams against the actual integrated source.
5. Restore trusted dependency installation, generate a genuine lockfile and pass clean builds.
6. Implement MAC vault, provider capability adapters, environment synchronization and durable release orchestration.
7. Run live authenticated staging acceptance, browser E2E, tenant/security/privacy checks, monitoring and restore drills.
8. Keep production NO-GO until every applicable release gate has recorded evidence.

## Evidence integrity

This record distinguishes repository-committed documentation from locally verified candidate artifacts. It does not claim that the local candidate ZIP is already stored in GitHub, that application source has been integrated, or that a live deployment has been completed.