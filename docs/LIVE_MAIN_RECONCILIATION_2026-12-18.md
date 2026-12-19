# AMMB live canonical-main reconciliation — 18 December 2026

**Repository:** `AMMBureau/ammbureau`  
**Inspected ref:** `main`  
**Observed tree SHA:** `773e8d4fb2dea7dfb84a7f7faa8fb9c19a8ca683`  
**Release decision:** **NO-GO**  
**Purpose:** Record a fresh GitHub-side inventory and prevent historical snapshots from being mistaken for the current canonical source state.

## 1. What is actually present on main

The recursive Git tree contains 392 blobs and the following application-related source surfaces:

- `frontend/`: a small React/Vite preview workspace with `src/App.tsx`, `src/main.tsx`, navigation helpers, styles and navigation/accessibility tests.
- `frontend/package.json` and `frontend/package-lock.json`: an authentic lockfile for that isolated frontend workspace.
- `server/`: selected TypeScript models plus tenant-context, tenant-query-safety, member-privacy and validation helpers.
- `.github/workflows/`: frontend build, frontend navigation, recovery-governance and tenant-query-safety workflows.
- Extensive recovery, architecture, requirement-traceability and implementation-status records.

This corrects older reports that described main as having no frontend workspace or no server-related files.

## 2. What is not established on main

The inspected tree does **not** contain the complete recovered AMMB product application:

- No root `package.json`, root lockfile or root TypeScript application configuration.
- No complete `server/index.ts` application bootstrap, complete API/router/service/worker set, or integrated backend runtime.
- The frontend workspace is a preview shell, not the recovered full product frontend. Its `App.tsx` is not evidence that the Round20/Iteration16 product screens and workflows have been integrated.
- The presence of selected server models/helpers is not proof that every helper is wired into authenticated routes or that runtime tenant isolation is enforced end to end.

## 3. Build and test evidence — keep scopes separate

- The isolated frontend workspace has a committed npm lockfile and a successful exact-head GitHub Actions build/test run recorded in `docs/FRONTEND_DEPENDENCY_LOCKFILE_AND_BUILD_2026-12-19.md` (run #50429206338: 10 passed, 0 failed).
- This proves reproducible install/build/test for the preview workspace only. It does not prove a root/full-application build or backend build.
- The fresh Round20, Round23 and Iteration16 candidate revalidation recorded in `docs/recovery/ROUND224_FRESH_RECOVERY_CANDIDATE_REVALIDATION_2026-12-19.md` totals 616 offline tests and 170 MJS syntax checks passing across three separately extracted candidates. These are candidate-only tests, not tests of the integrated application on main.
- No complete authenticated MongoDB/API/browser lifecycle, live MAC vault, provider provisioning, autonomous-agent lifecycle, production deployment, or backup/restore acceptance is established by these results.

## 4. Source lineage and merge holds

- Round20, Round23 and Iteration16 remain divergent source lineages requiring path-level semantic reconciliation; do not overlay one archive wholesale.
- The exact Round68 tenant-lifecycle archive payload remains an identified missing input in the recovery records; its intake metadata is not the archive itself.
- Open draft PR #149 explicitly records a patch blob SHA mismatch between the repository-preserved Round221 artifact and the locally replay-tested artifact. Do not merge it until the exact bytes are corrected and independently replayed.
- Other recovery/evidence PRs must be evaluated by their own scope; documentation-only evidence is not application-source integration.

## 5. Execution order

1. Preserve and checksum every candidate archive and patch; recover missing payloads from their original source.
2. Produce a per-path and per-API reconciliation register across Round20, Round23, Iteration16 and every later security/privacy/MAC patch. Resolve semantic conflicts; retain provenance.
3. Build a dedicated application integration branch from a verified base. Import the complete frontend/backend, real manifests, migrations, tests and runtime entrypoints only after lineage decisions are recorded.
4. Restore the authentic full dependency graph and generate its lockfile from a successful clean install. Keep the existing preview workspace workflow separate until the full app is independently buildable.
5. Wire tenant/privacy/authentication controls into actual routes and services; test adversarial cross-tenant access, CSRF, session/MFA, audit durability, erasure and moderation.
6. Implement and verify the actual MAC vault, UI-independent secure provisioning, provider adapters, environment sync and release orchestration. Never place secrets in Git, issues, logs or client bundles.
7. Complete the autonomous agent lifecycle with governed memory, authorised retrieval, least-privilege tools, approvals, human handoff, usage/cost limits and tenant isolation.
8. Run disposable database/API/browser E2E, accessibility/localization, backup/restore, rollback and authenticated staging acceptance.

## 6. Workstream tracking

Continue the existing canonical work items rather than duplicating them:

- #91 — complete AMMB frontend recovery and operationalisation.
- #54 — Iteration16 concurrency/security reconciliation.
- #6 — full application dependency/build recovery (the preview workspace build is a narrower partial milestone).
- #90 — autonomous AI agent lifecycle.
- #110 — MAC provider-independent deployment control plane.
- #103 — Telegram integration through the shared agent and real MAC vault.
- #1 — protect `main` before canonical application integration.

## 7. Release gate

No feature is to be labelled fully operational merely because a model/helper, preview page, candidate archive, offline test, workflow, or design document exists. Track separately: source-integrated, automated-test-passed, runtime-verified, authenticated-staging-accepted, and production-approved.

**0/97 requirements are currently evidenced as production-certified in the canonical status record. Production remains NO-GO.** No credentials or private user data are included in this report.
