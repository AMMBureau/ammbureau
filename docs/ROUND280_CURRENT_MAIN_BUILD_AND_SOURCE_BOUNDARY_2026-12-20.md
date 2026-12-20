# Round280 — current main build and source-boundary verification

**Date:** 20 December 2026  
**Repository:** AMMBureau/ammbureau  
**Audited main commit:** `a20b3ba346cb0b8bfd08f857414cb579a3ce7728` (Round279 merge)

## Current repository shape

A fresh GitHub contents inspection confirms that canonical `main` is no longer accurately described as documentation-only. It contains selected executable foundations:

- `frontend/src/App.tsx`, `main.tsx`, `styles.css`, navigation helpers and a shared country catalogue;
- `frontend/package.json` and `frontend/package-lock.json`;
- `server/tenantContext.ts`, tenant query safety, member privacy and validation helpers;
- selected `server/models/*.ts` models, including tenant, member, account, introduction, consent, erasure, moderation and notification records;
- focused frontend, tenant-query, model-registration and active-request-index tests;
- frontend build/navigation and tenant/recovery CI workflows.

The repository root listing does not contain a root `package.json`, root lockfile, or root TypeScript project. The server directory does not contain the complete `server/index.ts` bootstrap/routes/services/workers. The frontend is an isolated preview workspace, not a fully wired product frontend. Therefore selected source foundations are present, but the complete authenticated AMMB application is not integrated.

## Frontend build and country catalogue

The post-merge workflow for PR #202 / commit `ff9c9eee7dc76ddccbd926bd97934bae6bc3c8a3` has now been rechecked:
- Frontend build, TypeScript/Vite and frontend tests: workflow run [50588545166](https://github.com/AMMBureau/ammbureau/actions/runs/50588545166) — **completed successfully**.
- Recovery governance: workflow run [50588545176](https://github.com/AMMBureau/ammbureau/actions/runs/50588545176) — **completed successfully**.
- PR-head navigation and country checks are recorded in Round270.

The committed Discover country catalogue contains 249 unique assigned ISO 3166-1 alpha-2 entries. Tests cover unique codes, all exact code lookups, prefix/name search, accent-insensitive matching, alphabetical empty-query results and commonly omitted territory entries. This scope is the assigned ISO alpha-2 set; it does not claim that every disputed or geographic entity has an ISO code.

The Discover selector is still preview-only: selections are in browser state and are not persisted to a member profile or applied to authenticated live discovery.

## Round279 current-head CI

Round279 PR #215 merged as `a20b3ba346cb0b8bfd08f857414cb579a3ce7728`. Its pull-request workflow run [50599920180](https://github.com/AMMBureau/ammbureau/actions/runs/50599920180) passed:
- Recovery documentation invariants.
- Tenant isolation and privacy contract tests.

The post-merge push workflow run [50599953618](https://github.com/AMMBureau/ammbureau/actions/runs/50599953618) also completed successfully for recovery governance. These checks do not constitute a full application build or live runtime verification.

## Candidate PR hold

Open PRs #37, #43, #59, #60 and #149 remain drafts and/or incomplete recovery candidates. Round279 records the exact reasons not to promote them. In particular, PR #149's fetched Round221 patch blob SHA still differs from the SHA recorded by its report; it must remain unmerged until repository bytes are replaced with the exact replay-tested artifact and independently re-hashed/replayed.

## Release blockers

1. Recover missing historical source payloads, including the distinct Round68 322-file archive and outstanding Round129–131, Round161–163 and Round72–76 artifacts.
2. Reconcile Round20, Round23 and Iteration16 per path/function while preserving later security fixes; no wholesale overlay.
3. Integrate the complete frontend and backend, including server bootstrap, authenticated routes, services and workers.
4. Restore the authentic root dependency manifest/lockfile and reproducible full-project build.
5. Wire preview pages to authenticated APIs and server-derived tenant/chapter authorization.
6. Complete transactional audit/outbox, MFA/session, privacy erasure, moderation/evidence, notifications and MAC/MAD workflows.
7. Verify autonomous-agent lifecycle, tool governance, approvals and monitoring in authenticated staging.
8. Complete MongoDB/API/browser E2E, accessibility/localization, backup/restore and provider deployment acceptance.
9. Confirm and enforce main branch protection and required checks.

## Release decision

**PRODUCTION: NO-GO.** Frontend preview CI and selected server contract tests are genuine progress, but do not prove a complete authenticated application, live member discovery, full agent lifecycle, MAC/MAD operation or production readiness. Production-certified requirements remain **0/97** until the full acceptance evidence exists.

Never commit credentials, private member data, database connection strings or secret values.