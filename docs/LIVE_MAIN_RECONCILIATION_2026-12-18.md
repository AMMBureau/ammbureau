# AMMB live canonical-main reconciliation — 19 December 2026

**Repository:** `AMMBureau/ammbureau`  
**Inspected ref:** `main`  
**Observed commit:** `614b7ba663203bb9fce43bf4ce2da7e3ac21b78a`  
**Observed recursive tree SHA:** `614b7ba663203bb9fce43bf4ce2da7e3ac21b78a`  
**Observed tree entries:** 417 (not truncated)  
**Release decision:** **NO-GO**

## 1. What is present on canonical main

- `frontend/`: React/Vite preview workspace, navigation/accessibility helpers, styles, country dataset, Discover country selector and contract tests.
- `frontend/package.json` and `frontend/package-lock.json`: authentic lockfile for the isolated preview workspace.
- `server/models/`: selected Mongoose model definitions.
- `server/`: selected tenant-context, tenant-query-safety, member-privacy and validation helpers/declarations.
- `.github/workflows/`: frontend build/tests, navigation tests, recovery governance, tenant-query safety and recovery verification workflows.
- Extensive recovery, architecture, requirement traceability, implementation status and source-lineage evidence.

## 2. Latest merged Discover country milestone

PR #162, `feat(frontend): add complete country filters to Discover`, was merged on 19 December 2026. It added the 195-country ISO alpha-2 baseline, searchable country multi-select, selected-country removal and Any country/Clear behavior.

The resulting canonical `main` head is `614b7ba663203bb9fce43bf4ce2da7e3ac21b78a`. GitHub Actions completed successfully for:
- Frontend build and tests: [run #50463521925](https://github.com/AMMBureau/ammbureau/actions/runs/50463521925).
- Recovery governance: [run #50463521908](https://github.com/AMMBureau/ammbureau/actions/runs/50463521908).

**Scope:** this is a frontend-local selection milestone. Country preferences are not yet persisted, no authenticated discovery API is connected to the preview shell, and tenant/chapter/consent enforcement is not end-to-end runtime-verified.

## 3. What is not established on main

The complete recovered AMMB product application is not integrated:

- No root `package.json`, root dependency lockfile or root TypeScript application configuration.
- No complete `server/index.ts` bootstrap, complete authenticated API/router/service/worker set or integrated backend runtime.
- The frontend workspace remains a preview shell; its module placeholders are not the Round20/ Round23/Iteration16 product workflows.
- Selected models and security helpers do not prove every control is wired into authenticated routes or that runtime tenant isolation is enforced end to end.

## 4. Build and test evidence — scopes must remain separate

- The isolated frontend workspace has a committed npm lockfile and successful exact-main frontend build/test workflow (run #50463521925).
- That workflow proves reproducible install/build/test for the preview workspace only, not the full application or backend.
- Round20, Round23 and Iteration16 offline candidate tests are candidate-only evidence. They are not tests of a single integrated application on main.
- No complete authenticated MongoDB/API/browser lifecycle, live MAC vault, provider provisioning, autonomous-agent lifecycle, production deployment or backup/restore acceptance is established.

## 5. Source-lineage and merge holds

- Round20, Round23 and Iteration16 remain divergent source lineages requiring path-level semantic reconciliation; do not overlay one archive wholesale.
- The exact Round68 tenant-lifecycle archive payload remains an identified missing input; intake metadata is not the archive itself.
- Draft PR #149 concerns Round221 candidate patch evidence. Its exact repository artifact must be byte-verified and replayed against its declared parent before any promotion; it is not canonical application integration.
- Documentation/evidence PRs must not be treated as application-source integration.

## 6. Execution order

1. Preserve and checksum every candidate archive and patch; recover missing payloads from original sources.
2. Complete per-path and per-API semantic reconciliation across Round20, Round23, Iteration16 and later security/privacy/MAC patches.
3. Build a dedicated application integration branch from a verified base; import the complete frontend/backend, manifests, migrations, tests and runtime entrypoints only after lineage decisions.
4. Restore the authentic full dependency graph and generate its lockfile from a successful clean install. Keep preview workspace build evidence separate.
5. Wire tenant/privacy/authentication controls into actual routes/services; test cross-tenant access, CSRF, session/MFA, audit durability, erasure and moderation.
6. Implement and verify the actual MAC vault, UI-independent secure provisioning, provider adapters, environment sync and release orchestration. Never place secrets in Git, issues, logs or client bundles.
7. Complete the autonomous agent lifecycle with governed memory, authorised retrieval, least-privilege tools, approvals, human handoff, usage/cost limits and tenant isolation.
8. Run disposable database/API/browser E2E, accessibility/localization, backup/restore, rollback and authenticated staging acceptance.

## 7. Canonical work items

Continue existing work items rather than duplicating them:

- #91 — complete AMMB frontend recovery and operationalisation.
- #54 — Iteration16 concurrency/security reconciliation.
- #6 — full application dependency/build recovery.
- #90 — autonomous AI agent lifecycle.
- #110 — MAC provider-independent deployment control plane.
- #103 — Telegram integration through the shared agent and real MAC vault.
- #1 — protect `main` before canonical application integration.

## 8. Release gate

Track each feature separately as source-integrated, automated-test-passed, runtime-verified, authenticated-staging-accepted and production-approved. A preview page, helper, candidate archive, offline test or workflow alone is not production acceptance.

**0/97 requirements are currently evidenced as production-certified. Production remains NO-GO.** No credentials or private user data are included in this report.
