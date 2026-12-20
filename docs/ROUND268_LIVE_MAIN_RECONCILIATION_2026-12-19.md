# AMMB live repository reconciliation — Round268

**Audit date:** 2026-12-19  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Default branch:** `main`  
**Verified main commit:** `260193ee0faac5a014ca4b8ab2f723b9db02d5a0`  
**Verified recursive tree:** `b0773c5f26201736d300253ef44fbcac99a9501b` — 461 entries, not truncated.  
**Scope:** live GitHub structure, frontend workspace, server foundations, CI, branch protection, open PRs and source-candidate lineage.

## Executive status

The canonical repository is materially more advanced than the older documentation-only snapshots. It now contains a real but deliberately limited React/Vite preview frontend, selected server-side tenant/privacy/model foundations, a committed frontend lockfile, tests and CI.

That progress must not be overstated: the complete recovered AMMB product application, matching backend bootstrap/routes/services/workers, authenticated integration and production runtime are not established by this workspace. **Production remains NO-GO.**

## 1. Verified canonical source inventory

The live `main` recursive tree contains 461 entries and is not truncated. Root includes `.github/`, `docs/`, `frontend/`, `recovery/`, `scripts/` and `server/`.

### Frontend workspace

Verified files include:
- `frontend/package.json`, `frontend/package-lock.json`, `frontend/tsconfig.json`, `frontend/vite.config.ts`, `frontend/index.html`;
- `frontend/src/App.tsx`, `main.tsx`, `styles.css`, navigation modules and country-search modules;
- four Node test files under `frontend/tests/` and a country module test under `frontend/src/`.

The workspace README explicitly classifies this as a navigation/accessibility preview foundation, not the recovered complete Round23 application or production-ready frontend. Account, tenant and role selectors are preview labels; they do not authenticate, resolve tenants or authorize operations. Live areas remain disconnected and preview actions must not claim to submit or persist member data.

The country module contains 249 assigned ISO 3166-1 alpha-2 entries (195-state baseline plus the remaining assigned areas). This is broader than a sovereign-state-only list. Confirm the user's required country, territory and dependency policy against the dataset; do not silently equate ISO-assigned entries with every geographic territory or dependency.

### Server foundations

The current tree includes selected models and helpers such as:
- `server/models/` for accounts, members, tenants, introductions, Wali relationships, verification, reports, moderation, audit, notifications, consent and erasure records;
- `server/tenantContext.ts`, `server/tenantQuerySafety.mjs`, `server/memberPrivacy.mjs`, `server/validation.ts` and active-request index preflight.

These are useful foundations, not proof of a complete Express application entrypoint, route/controller/service layer, worker system, full dependency graph or running API.

## 2. CI evidence — exact scope

At verified main commit `260193ee0faac5a014ca4b8ab2f723b9db02d5a0`, GitHub Actions reported:
- AMMB frontend build and tests: **success**, run [50587901758](https://github.com/AMMBureau/ammbureau/actions/runs/50587901758);
- AMMB recovery governance checks: **success**, run [50587901788](https://github.com/AMMBureau/ammbureau/actions/runs/50587901788).

The frontend package has its own manifest and lockfile. These successful workflows validate the isolated preview workspace and governance checks only. They do not prove a full recovered-app build, server build, MongoDB/API integration, authenticated browser E2E, tenant-isolation runtime acceptance or production deployment.

## 3. Source-candidate lineage check

The branch `frontend/round23-product-source-candidate-2026-12-19` resolves to `3db1f87143bbddb981ba8ea3aa5c28d07c651578`. GitHub compare against current `main` reports:
- `main` is 128 commits ahead;
- candidate branch is 0 commits ahead;
- no candidate-only commits are available to merge from that ref.

Its recursive tree has 386 entries and is not truncated. This branch therefore is not a current, independently mergeable source delta. It must not be treated as proof that the full recovered product frontend has been imported. Continue from the actual Round20/Iteration16 archives and independently verified manifests/patches, with path-level provenance and semantic reconciliation.

## 4. Current open pull requests

A direct GitHub `pulls?state=open` inventory returned five open PRs, all drafts:
- #149 — Round221 Express CSRF middleware test evidence;
- #60 — Round131 audit-integrity source-lineage reconciliation;
- #59 — Round130 durable audit-intent candidate evidence;
- #43 — partial Round29 source evidence;
- #37 — audit-integrity transactional-outbox remediation design.

Do not merge these solely to reduce the queue. #43, #59 and #60 are explicitly partial/evidence-only. #149 has a recorded repository blob mismatch against the locally replay-tested patch and explicitly says do not merge. #37 is a design-only candidate, not an implementation. Each requires its own provenance, complete diff, test and acceptance review before any promotion.

## 5. Main branch protection

GitHub's branches API reports `main.protected = false` at the verified commit. Existing issue [#1](https://github.com/AMMBureau/ammbureau/issues/1) records that the connected integration cannot read or configure the dedicated branch-protection endpoint and that administrator action is required.

Required administrator configuration:
- require pull requests for changes to `main`;
- require appropriate approving review and conversation resolution;
- require recovery-governance and applicable frontend/backend/security checks;
- block force pushes and branch deletion;
- enable signed commits if supported by the repository's policy.

Do not bypass this gate or claim protection is enabled.

## 6. Canonical blockers — continue existing issues

Do not create duplicate issues. Continue the existing work:
- [#91](https://github.com/AMMBureau/ammbureau/issues/91) — recover, reconcile and operationalise the complete frontend;
- [#6](https://github.com/AMMBureau/ammbureau/issues/6) — reproducible dependency installation and full application build;
- [#1](https://github.com/AMMBureau/ammbureau/issues/1) — protect `main`;
- [#160](https://github.com/AMMBureau/ammbureau/issues/160) and [#30](https://github.com/AMMBureau/ammbureau/issues/30) — recover and hash-verify historical source archives/patches;
- [#54](https://github.com/AMMBureau/ammbureau/issues/54) — Iteration16 concurrency/security controls;
- [#47](https://github.com/AMMBureau/ammbureau/issues/47) — map all 97 requirements to source paths, hashes and acceptance evidence;
- [#32](https://github.com/AMMBureau/ammbureau/issues/32) — fail-closed audit logging / transactional outbox;
- [#90](https://github.com/AMMBureau/ammbureau/issues/90) and [#103](https://github.com/AMMBureau/ammbureau/issues/103) — autonomous agent lifecycle and Telegram integration;
- [#110](https://github.com/AMMBureau/ammbureau/issues/110) — MAC provider-independent deployment control plane;
- [#3](https://github.com/AMMBureau/ammbureau/issues/3) and [#4](https://github.com/AMMBureau/ammbureau/issues/4) — demo-data controls and complete fail-closed cleanup.

## 7. Next execution sequence

1. Preserve current `main`, candidate archives, hashes and branch ancestry; do not force-push or overlay whole archives.
2. Recover exact missing Round24–30, Round68 and Round72–76 payloads; verify byte sizes, SHA-256 and declared parents.
3. Build a per-path comparison of Round20, Round23, Iteration16 and later security/privacy/MAC changes; record conflicts and selected resolution.
4. Establish a dedicated integration branch containing one coherent frontend/backend lineage, migrations, authentic manifests, tests and runtime entrypoints.
5. Restore the complete dependency graph using a trusted npm registry/cache and authentic lockfile; run clean install, typecheck, frontend and backend builds, and full tests from a fresh checkout.
6. Verify authenticated workflows against disposable MongoDB/API and browser E2E: all roles, tenant/chapter boundaries, MFA/session/CSRF, privacy/erasure, moderation/evidence, audit durability and notification delivery.
7. Finish every frontend module and connect it only to verified, server-authorized APIs; cover accessibility, responsive layouts, localization/RTL and the accepted country/territory dataset.
8. Complete MAC/MAD vault provisioning, provider adapters, redacted environment sync, approval-gated deploy/rollback, demo-data lifecycle and audit controls.
9. Complete the autonomous agent's authenticated, tenant-isolated lifecycle, tool approvals, human handoff, safety/moderation, observability and Telegram integration.
10. Stage only after backup/restore, monitoring, rollback and security gates pass. Keep production NO-GO until explicit acceptance.

## 8. Safety and evidence rules

- Never commit secrets, credentials, database URIs, tokens, encryption keys, private member data or populated secret values.
- Keep source-integrated, tests-passed, runtime-verified, staging-accepted and production-approved as separate statuses.
- Do not claim a feature is operational because a UI preview, candidate report, offline test count or CI job exists.
- All durable project requirements, decisions, hashes, implementation records and release evidence belong in this repository.

**Round268 conclusion:** repository and preview-workspace CI are healthy at the checked commit; complete application recovery/integration, full build, runtime acceptance, branch protection and production release remain outstanding.
