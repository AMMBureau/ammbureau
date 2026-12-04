# AMMB Round61 — canonical source integration and runtime blocker verification

**Date:** 4 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Working branch:** `recovery/round61-source-lineage-and-csrf-review`  
**Production decision:** **NO-GO**

## Archive provenance and integrity

- Recovered the complete handoff bundle containing 85 original ZIP archives.
- Verified all 85 archive SHA-256 values against `evidence/archive_manifest.csv`; all 85 matched.
- Verified all 85 ZIPs with ZIP integrity checks; zero corrupt members.
- Exact Round20 source archive: `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip`.
- Round20 archive SHA-256: `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`.
- Round20 contains 233 files; independently verified 70/70 JavaScript/MJS syntax checks and 244/244 offline tests.
- Iteration16 archive SHA-256: `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`.
- Iteration16 contains 163 files; independently verified 29/29 JavaScript/MJS syntax checks and 126/126 offline tests.

## Source selection decision

**Provisional integration base: Round20. Canonical approval: NOT GRANTED.**

Round20 and Iteration16 have 114 shared normalized paths, of which 66 differ; Round20 has 119 unique paths and Iteration16 has 49 unique paths. They are not a safe whole-tree overlay or simple superset/subset relationship.

Round20 is the safer feature-complete base for the current recovery candidate because it preserves substantially more moderation, appeals, MFA, erasure, evidence, privacy and lifecycle modules and its offline suite is broader (244 vs 126). Iteration16 contributes later security/privacy hardening and CI material, including CSRF origin validation, proxy hardening, discovery projection and source audit helpers. These improvements must be selectively ported and retested rather than replacing Round20 wholesale.

The 66 conflicting paths include high-risk files: `package.json`, `compose.yml`, `nginx.conf`, `server/index.ts`, `server/authorization.ts`, `server/tenantContext.ts`, `server/security.mjs`, account/member/data-rights/notification/verification models, `src/App.tsx`, and `src/lib/api.ts`. Each requires semantic review before canonical source approval.

## Round61 isolated source remediation

A separate working copy of the exact Round20 candidate was created. The following minimal Iteration16 security hardening was ported:

1. CSRF origin/referer validation for cookie-authenticated `POST`, `PUT`, `PATCH` and `DELETE` requests.
2. Bearer-only requests without the ambient session cookie remain unaffected.
3. A CSRF regression test was added to the offline suite.

Verification on this isolated Round61 candidate:
- Offline suite: **247 passed, 0 failed** (Round20 244 plus 3 CSRF checks).
- JavaScript/MJS syntax: **71/71 passed**.
- No live HTTP CSRF test was run; this is source-contract verification only.

The candidate patch is stored separately as `ROUND61_CSRF_SOURCE_PATCH.diff`; it has not been applied to GitHub `main` or represented as live security certification.

## Fresh dependency/build/runtime checks

- `npm ping --fetch-timeout=12000 --fetch-retries=0`: failed with `EAI_AGAIN` resolving `registry.npmjs.org`.
- No `package-lock.json`, `npm-shrinkwrap.json`, `pnpm-lock.yaml` or `yarn.lock` exists in the Round20 candidate root.
- `npm run build`: fails with `TS2688: Cannot find type definition file for 'vite/client'` because project dependencies are not installed.
- `npm run runtime:preflight`: **0/15 passed; 15 blocked**. Vite, TypeScript, React, React DOM, Express, Mongoose, Vitest, tsx, lockfile, Docker, Podman, mongod, mongosh, ClamAV and npm registry DNS are unavailable.

No lockfile was fabricated and no dependency resolution was guessed. No database, production environment, external evidence volume or real user data was touched.

## GitHub integration boundary

The connected GitHub repository currently contains documentation and recovery reports, not the canonical application source tree. A full source import requires a reviewed multi-file tree/commit operation or a Git push. The current container cannot resolve `github.com`, and the source archive has not been blindly overlaid into `main`. Round61 source work remains an isolated candidate until all 66 Round20/Iteration16 conflicting paths and all other source-lineage changes are reviewed.

## Remaining gates

1. Review all 66 Round20/Iteration16 conflicting paths and document chosen provenance per file.
2. Integrate Iteration16's unique security/privacy improvements selectively without regressing Round20's moderation/erasure/MFA functionality.
3. Reconcile subsequent Round21–43 patch artifacts against the selected candidate, verifying ZIP payload hashes before application.
4. Restore npm registry or provide a verified offline package cache; generate a real lockfile; clean install; client/server typecheck and build.
5. Start disposable multi-tenant MongoDB/API and run migration, authorization, tenant-boundary, CSRF, MFA/step-up, moderation/evidence, erasure, notifications and MAC lifecycle tests.
6. Run browser E2E/accessibility, deployment/TLS, monitoring and backup/restore tests.
7. Enable branch protection before canonical source integration.

**Production decision: NO-GO.**