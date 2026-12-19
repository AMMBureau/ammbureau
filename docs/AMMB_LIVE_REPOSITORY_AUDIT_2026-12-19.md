# AMMB live repository audit and autonomous continuation checkpoint

**Audit date:** 2026-12-19  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Audited branch:** `main`  
**Audited main tree:** `ba451b4932cccfeec462ac2fbf3f383199f96c94`  
**Scope:** live repository structure, frontend, CI, open pull requests, open work items and release gates.

## 1. Live repository facts

The GitHub repository is reachable through the authorised AMMBureau connection. The connected account reports admin, maintain, push, triage and pull permissions. The default branch is `main`.

The recursive tree contains **426 entries** and is not truncated. The root currently contains `.github/`, `docs/`, `frontend/`, `recovery/`, `scripts/`, and `server/`, plus repository-level README and recovery status documents.

This is a material change from earlier snapshots that described a documentation-only repository. The live main branch now contains a frontend workspace and selected server models/security helpers. Do not reuse the older statement that no frontend or server source exists without qualifying its scope.

## 2. Frontend status — workspace exists, full product frontend not integrated

Canonical `main` contains:
- `frontend/package.json` and `frontend/package-lock.json`;
- `frontend/src/App.tsx`, `main.tsx`, navigation and country modules;
- frontend CSS and Vite/TypeScript configuration;
- Node test suites for navigation, mobile drawer keyboard handling, accessibility contracts and country search.

The current `App.tsx` is a **preview workspace shell**, not the complete AMMB application. It explicitly identifies live member, chapter, introduction, verification and security services as not connected. It has role-preview controls, route/navigation placeholders and country preference UI; these are not authenticated product workflows or API integration.

The country module reports a 195-country ISO 3166-1 alpha-2 baseline and explicitly excludes territories and dependencies. Treat the user's requirement for worldwide country/territory coverage as outstanding until the accepted country/territory dataset and UX are agreed and tested.

The recovered Round23 candidate is described in prior repository evidence as a much larger frontend and matching backend/API. Its complete source lineage and matching backend still require verified transfer and semantic reconciliation. The small frontend shell must not be presented as that recovered application.

## 3. Build and CI status — scope carefully bounded

The latest visible main-branch runs include successful **AMMB frontend build and tests** and successful **AMMB recovery governance checks**. This demonstrates that the committed frontend workspace currently passes its own CI workflow.

It does **not** establish:
- a root-level full-application dependency graph or production build;
- complete Express/API bootstrap, authenticated routes, workers or service layer;
- integration of the recovered full frontend and backend;
- live MongoDB/API, browser end-to-end or tenant-isolation runtime acceptance;
- live MAC vault, provider provisioning, deployment lifecycle or rollback.

The frontend workspace has its own package manifest and lockfile. Do not conflate this workspace lockfile with the missing/unevidenced full-application dependency graph. A successful preview-workspace build is not a production release gate.

## 4. Current open pull requests

The live open-PR query returned six open draft PRs:
- #169 — Round234 autonomous execution/remediation register;
- #149 — Round221/219 Express CSRF middleware test evidence;
- #60 — Round131 audit-integrity source-lineage reconciliation;
- #59 — Round130 durable audit-intent candidate evidence;
- #43 — partial Round29 source evidence;
- #37 — audit-integrity transactional-outbox remediation design.

All six are draft PRs in the returned snapshot. No draft is to be merged merely to reduce the open-PR count. Promote only after inspecting its complete diff, declared source parent, artifact provenance, tests, overlap with canonical changes and mergeability. Incomplete historical evidence PRs remain evidence-only.

## 5. Priority open issues confirmed on GitHub

- #160 — recover and SHA-256 verify historical source archive payloads;
- #110 — implement MAC provider-independent deployment control plane;
- #103 — integrate Telegram bot with the shared autonomous agent;
- #91 — recover, reconcile and operationalise the complete frontend;
- #90 — operationalise the multi-dimensional autonomous AI agent;
- #54 — restore Iteration16 concurrency and security controls;
- #47 — map all 97 requirements to source paths, hashes and acceptance evidence;
- #32 — fail-closed or transactional-outbox audit logging;
- #30 — preserve and replay exact Round72–76 candidate patches;
- #6 — reproducible dependency installation and production build;
- #4 and #3 — demo-data cleanup and MAC demo-data controls;
- #1 — protect main before canonical application source integration.

Continue these canonical work items; avoid creating duplicate issues for the same blockers.

## 6. Required next execution sequence

1. **Protect and preserve:** inspect main branch rules and retain immutable hashes for all recovery archives, patch payloads and candidate parents. Do not force-push or overwrite canonical history.
2. **Recover exact inputs:** resolve #160 and #30; recover missing Round24–30, Round68 and Round72–76 payloads from their original sources and verify byte length and SHA-256.
3. **Reconcile source semantically:** compare Round20, Round23, Iteration16 and later security/privacy/MAC patches per path and API contract. Never apply a whole-archive overlay over later controls.
4. **Create a dedicated application integration branch:** import only the provenance-verified complete frontend, matching backend, migrations, manifests, tests and runtime entrypoints as a coherent source lineage.
5. **Restore the real dependency graph:** perform a clean install from an approved registry, generate a genuine lockfile, then run typecheck and production builds from a fresh checkout. Do not fabricate lockfiles or type shims.
6. **Verify authenticated runtime:** disposable MongoDB/API integration, all-role browser E2E, tenant-isolation negative tests, MFA/session/CSRF, privacy/erasure, moderation/evidence, audit durability and notification delivery.
7. **Finish frontend completeness:** connect every required route to authorised APIs and acceptance tests; cover accessibility, responsive layouts, localisation and the complete accepted country/territory dataset.
8. **Operationalise MAC and the agent:** implement server-side vault provisioning, provider capability adapters, redacted environment sync, approval-gated release/rollback, demo-data lifecycle, Telegram integration, least-privilege tools, human approval/handoff and tenant-isolated agent lifecycle.
9. **Stage and release:** verify monitoring, backups, restore, rollback and authenticated staging before production approval.

## 7. Release decision

**Production remains NO-GO.** The current successful frontend and governance workflows are useful progress, but they do not prove a complete integrated product or live authenticated deployment. Keep source-integrated, test-passed, runtime-verified, staging-accepted and production-approved as separate statuses for every requirement.

All project decisions, implementation status, recovery evidence, test results and release gates belong in this repository. Never commit credentials, tokens, database URIs, encryption keys, private member data or populated secrets.
