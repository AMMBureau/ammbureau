# Round226 — live repository operationalisation checkpoint

**Date:** 19 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Inspected default branch:** `main` at `eea223480a6f3c643543149f4f0ee820bd4c4b10`  
**Decision:** Production remains **NO-GO**.

## Scope and method

This checkpoint records a fresh GitHub API inspection of the canonical repository tree, open pull requests, branches, frontend package files, server source inventory, and recent workflow activity. It supersedes stale tree-size/source-absence statements in earlier dated snapshots only where explicitly noted below. Historical candidate reports remain historical evidence and are not silently promoted to canonical implementation.

## Current canonical source inventory

The inspected recursive `main` tree contains 410 entries and is not truncated. The repository root contains `.github/`, `.gitignore`, `README.md`, `RECOVERY_STATUS.md`, `docs/`, `frontend/`, `recovery/`, `scripts/` and `server/`.

### Frontend

Canonical `main` contains an isolated React/Vite workspace:
- `frontend/package.json`, `frontend/package-lock.json` (npm lockfile v3), `frontend/tsconfig.json`, `frontend/vite.config.ts`, `frontend/index.html`.
- `frontend/src/App.tsx`, `frontend/src/main.tsx`, navigation helpers and styles.
- Dependency-free navigation/accessibility contract tests.
- `.github/workflows/frontend-build.yml` runs Node 22, `npm ci --prefix frontend`, `npm run build --prefix frontend`, and `npm test --prefix frontend`.

The lockfile/build evidence in `FRONTEND_DEPENDENCY_LOCKFILE_AND_BUILD_2026-12-19.md` records a successful final PR-head run (10 passed, 0 failed), including install, TypeScript/Vite production build and frontend contract tests. The merged preview workspace and its mobile-navigation accessibility corrections are real canonical source changes.

**Boundary:** this remains a preview shell. Its role selector is a local preview control, not authentication or authorization. Its module pages display disconnected/not-connected states; the app does not load authenticated member data or call the full product API. The frontend package lockfile is not the complete AMMB application dependency lockfile.

### Backend and platform

The inspected `server/` tree contains Mongoose model definitions and a limited set of tenant/privacy helper modules, including `tenantContext.ts`, `tenantQuerySafety.mjs`, `memberPrivacy.mjs`, declarations and validation. It does not contain a complete server bootstrap such as `server/index.ts`, nor the complete authenticated route/service/API runtime. The root has no full application `package.json` or root TypeScript project configuration.

The presence of model files and security helpers is useful integrated foundation work, but does not prove that the full recovered backend is running or that those helpers are wired to every product route and data path.

## Branch and pull-request governance

- The live branch API reports `main` at the commit above and `protected=false`.
- The open PR listing contains five PRs: #149, #60, #59, #43 and #37. All five are marked draft. They concern CSRF test evidence, audit-lineage evidence, partial audit-intent evidence, incomplete Round29 source evidence, and transactional-outbox design respectively.
- None is an eligible complete application integration PR. Do not mark evidence/design drafts ready or merge them simply to reduce backlog.
- Issue #1 remains an administrator action: configure a repository ruleset/branch protection requiring reviewed PRs, resolved conversations, governance checks, and appropriate application checks after the full application is integrated. The connected integration previously reported 403 for detailed branch-protection administration; no protection change is claimed here.

## Verification status

| Area | Verified state |
|---|---|
| Canonical frontend preview source | Present on main |
| Frontend lockfile | Present; authentic npm lockfile v3 for frontend package |
| Frontend clean install/build/tests | Passed on the recorded PR final head; workflow is committed |
| Navigation/accessibility contracts | Focused CI checks passed on recorded PR heads |
| Tenant/privacy backend primitives | Partial source integrated |
| Complete product frontend | Not integrated |
| Complete backend bootstrap/routes/services | Not integrated |
| Full root dependency graph and lockfile | Absent |
| Authenticated API + MongoDB runtime | Not demonstrated |
| Cross-tenant live integration and browser E2E | Not demonstrated |
| MAC secret vault/provider adapters/environment sync | Not operationally verified |
| Telegram secure provisioning | Not operationally verified |
| Autonomous agent authenticated lifecycle | Not operationally verified |
| Staging deployment, monitoring, rollback, restore drill | Not demonstrated |
| Production | **NO-GO** |

Recent main-branch recovery-governance workflow runs were successful. That workflow validates repository evidence/governance; it is not a substitute for application build, runtime, browser or deployment acceptance. Earlier failed runs on exploratory discovery-filter branches remain part of history; a later clean candidate run succeeded, but no blanket claim is made that every branch/check is green.

## Source recovery and integration blockers

1. Complete path-by-path semantic reconciliation of Round20, Round23, Iteration16 and later security patches remains required. Do not blindly overlay Iteration16 or treat candidate test counts as canonical-main tests.
2. Missing historical patch payloads and archive lineage must be recovered and hash-verified before replay. Do not fabricate archives, manifests, package lockfiles or test results.
3. The full product source must be transferred to a dedicated application branch with a path/hash provenance manifest, fetched back and byte-verified, then reviewed before merge.
4. Restore the complete root/server dependency graph and generate a genuine lockfile from successful dependency resolution. Keep the verified frontend preview lockfile separate.
5. Wire tenant, authorization, privacy, audit, CSRF, session and consent controls into the actual API routes and every relevant query/write path; prove with disposable multi-tenant integration and negative tests.
6. Complete the member, Wali/family, verification, introductions, messaging/media, safety, moderation, chapters/events, billing, notifications, MAC/MAD and autonomous-agent journeys with authenticated browser E2E.
7. Implement and verify the MAC vault and provider capability adapters. Disconnected providers may support deterministic dry-run plans only; do not claim remote provisioning or environment synchronization without connected, approved providers.
8. Complete accessibility, localization, responsive/low-bandwidth, observability, backups/restoration, incident response and rollback acceptance.

## Immediate execution order

- **P0:** recover and reconcile exact application source; publish a dedicated integration branch and path/hash manifest.
- **P0:** restore the complete dependency graph and reproducible root/server/frontend build.
- **P0:** integrate authenticated API, tenant isolation, consent and audit enforcement; run disposable MongoDB/API security tests.
- **P1:** complete core member and safeguarding workflows, then administration, MAC/MAD, billing, notifications and autonomous-agent lifecycle.
- **P1:** run role-based browser E2E, accessibility/localization and provider-backed staging drills.
- **Release:** keep production blocked until evidence is tied to the exact release commit and all required gates pass.

## Evidence integrity

This checkpoint is a repository-state audit and backlog update. It does not claim that a complete application has been integrated, that a live authenticated deployment exists, that MAC has provisioned a secret vault, or that the autonomous agent is operational. Never commit secrets, credentials, private personal data or populated environment values; keep secret values in the approved vault and document only names and handling procedures.
