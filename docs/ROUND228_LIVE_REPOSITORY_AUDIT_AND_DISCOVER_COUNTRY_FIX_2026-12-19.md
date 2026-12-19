# Round228 — live repository audit and Discover country-search fix (19 December 2026)

**Repository:** `AMMBureau/ammbureau`  
**Canonical branch:** `main`  
**Audit/merge commit:** `20a9423caec4f724ebab15fc04530315e1e7535a`  
**Disposition:** partial frontend milestone merged; whole application and production remain **NO-GO**.

## 1. Verified repository state

A fresh recursive Git tree inspection of `main` returned 419 entries (not truncated). The root contains `.github/`, `docs/`, `frontend/`, `recovery/`, `scripts/`, and `server/`. The frontend workspace has a committed `frontend/package.json` and `frontend/package-lock.json`, with React/Vite source, navigation, country-search helpers, styles and contract tests.

The root does **not** contain a root `package.json`; the frontend workspace is deliberately scoped under `frontend/`. The current frontend is a preview shell, not the recovered full Round23 product UI. Its README explicitly states that account/tenant/role selectors are preview labels, no authentication or authorization occurs, no live member data is loaded, and module controls do not submit real records.

The `server/` tree contains member-privacy and tenant-query helper modules, tenant context, validation and Mongoose model files. It does not contain the recovered application entrypoint `server/index.ts` or a complete integrated API service. These foundations must not be mistaken for a running backend.

## 2. Discover countries milestone

The previously merged country selector preserves a 195-entry country baseline and ISO alpha-2 codes. PR [#163](https://github.com/AMMBureau/ammbureau/pull/163) corrected the Discover preview component to call the shared `searchCountries` helper, ensuring exact ISO code precedence (for example, `UG` resolves to Uganda rather than unrelated country-name substring matches).

- PR #163 merged by squash into `main`.
- Merge commit: `20a9423caec4f724ebab15fc04530315e1e7535a`.
- Changed files: `frontend/src/App.tsx` and `frontend/src/countries.test.mjs`.
- PR-head GitHub Actions checks: frontend build, frontend navigation tests, and recovery-governance checks all passed.
- The post-merge frontend-build and recovery-documentation checks for the merge commit were still in progress at the time of this record; do not report those post-merge checks as passed until their final conclusions are inspected.

Scope is the preview selector only. Country choice is not yet connected to authenticated discovery APIs, member preference persistence, or tenant-aware server filtering.

## 3. Build and CI boundary

The frontend workspace has its own committed lockfile and GitHub Actions workflow. The final PR-head workflow ran `npm ci`, TypeScript project checks, Vite production build and frontend contract tests successfully; the workspace README records 10/10 frontend tests for the prior final scaffold head. This validates only `frontend/`.

It does not resolve the historical full application candidate's dependency graph, missing/blocked application build, or source-lineage reconciliation. No full backend build, live API/database integration, browser E2E, authenticated session, staging deployment, provider release, backup/restore or production acceptance was established by this audit.

## 4. Outstanding source and product gates

1. Recover and verify the exact missing source archives and patch payloads; do not substitute a checksum claim for missing bytes.
2. Reconcile Round20, Round23, Iteration16 and every later security patch path by path, preserving divergent variants and provenance. Do not blindly overlay Iteration16.
3. Recover the full frontend and backend application source, including the complete Express/Mongoose entrypoint and route/service wiring, into a dedicated reviewed application branch.
4. Restore the complete application dependency manifest and genuine reproducible lockfile; perform clean install, typecheck, frontend/backend production builds and tests on the same immutable commit.
5. Wire authentication, MFA/step-up, member profile/consent, discovery, introductions, Wali/family, verification, safety, moderation, notifications, chapters/events, MAC/MAD, billing/entitlements, audit, exports and erasure workflows to authenticated APIs with server-side role, tenant, ownership and consent enforcement.
6. Implement and verify private messaging/media, localization, accessibility, responsive/low-bandwidth behavior, and the multi-dimensional autonomous agent lifecycle with tool permissions, consent, audit, escalation and safety controls.
7. Complete Telegram integration only through the approved MAC vault flow: bot token and independent webhook secret remain secret values and must never enter source, chat, issues or logs. Validate HTTPS webhook secret-header checks, deduplication, least privilege, rate limiting, audit, retries and staging before activation.
8. Verify MAC/MAD provider-independent deployment registry, vault references, environment synchronization, release orchestration, rollback and health monitoring; verify each provider adapter separately.
9. Run disposable multi-tenant MongoDB/API/browser E2E and failure-injection tests for cross-tenant access, privacy defaults, concurrent writes, durable audit/outbox, demo-data enable/disable/hide/remove, evidence storage, legal holds, erasure and recovery.
10. Prove staging deployment, TLS, observability, backup restoration and rollback before any production release.

## 5. Open pull-request disposition

PR #163 was eligible for integration: its narrow frontend correctness fix had passing PR-head checks and was merged. Remaining open pull requests were reviewed at a high level. Draft recovery/evidence PRs (including #149, #60, #59, #43 and #37) are not eligible for automatic merge: they preserve candidate evidence, incomplete source payloads or unresolved integrity/provenance conditions. In particular, PR #149 explicitly records a mismatch between the repository-preserved patch blob and the locally replay-tested patch blob. Preserve these holds; do not merge evidence-only PRs as product implementation.

## 6. Release decision

**Production remains NO-GO.** The country-search correction is merged; the preview frontend workspace builds independently; neither fact proves the full AMMB application is integrated or operational. Every module must separately reach candidate-present, integrated, built, runtime-tested and operational acceptance states with evidence attached to the exact release commit.
