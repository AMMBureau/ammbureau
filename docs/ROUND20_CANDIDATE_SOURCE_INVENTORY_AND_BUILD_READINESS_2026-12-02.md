# AMMB Round 20 Candidate Source Inventory and Build Readiness Review

**Date:** 2 December 2026  
**Candidate:** Round 20 extracted source snapshot  
**Candidate SHA-256:** `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`  
**Repository target:** `AMMBureau/ammbureau`

## Scope

This review inspects the extracted Round 20 candidate's root package manifest, directory layout and file-type inventory. It is not a complete semantic review of every source file and does not select this snapshot as the final canonical baseline.

## Application structure observed

Top-level application directories:
- `docs/`
- `mongo-init/`
- `scripts/`
- `server/` (including `server/models/`)
- `src/` (including `src/components/`, `src/lib/`, `src/styles/`)
- `tests/`

Root configuration includes Vite, TypeScript, Dockerfiles for API and web, Compose configuration, Nginx configuration and `.env.example`.

The source tree inventory contains 70 `.mjs`, 63 `.md`, 37 `.ts`, 24 `.docx`, 17 `.mts`, 5 `.tsx`, 3 `.json`, 2 `.py`, 2 `.css`, and one each of `.yml`, `.web`, `.sh`, `.html`, `.gitignore`, `.example`, `.dockerignore`, `.conf`, `.api`, and `.csv`. Counts are file-extension inventory counts, not module completion counts.

## Package manifest observations

Package name/version: `ammbureau@0.1.0`.

Scripts include:
- development client/server and combined development
- TypeScript + server + Vite production build
- Vitest and a broad Node built-in offline contract suite
- tenant isolation, security, demo-data, privacy, notifications, entitlements, authorization, moderation, evidence, erasure and runtime preflight tests

Declared runtime dependencies include React, React DOM, Express, Mongoose, Socket.IO, Zod, CORS, dotenv, Vite React plugin and Lucide React. Declared development dependencies include TypeScript, Vite, Vitest, tsx, concurrently and relevant type packages.

## Concrete build blockers observed

- No npm/yarn/pnpm lockfile exists in the candidate root.
- Runtime preflight reported 0 of 15 checks passed.
- Project-local dependency executables/packages were absent in the inspected environment.
- npm registry DNS failed with `ECONNREFUSED`, preventing deterministic dependency installation and lockfile generation.
- Docker/Podman, MongoDB CLI/server tools and ClamAV were not available on PATH in the preflight environment.

## Decisions and non-decisions

1. Do not fabricate a lockfile or guess transitive dependency resolutions while registry access is unavailable.
2. Do not label a build as passed; frontend/backend production builds remain unverified.
3. Do not report module completion counts from extension counts or directory names.
4. Do not import this candidate wholesale into `main` until the 85-archive conflict inventory and later snapshots have been compared.
5. Preserve the original archive snapshots and their documentation, then resolve the source and document conflicts with provenance.

## Current evidence and next gates

- Round 20 offline suite: 244 passed, 0 failed, 0 skipped, 0 cancelled.
- Runtime preflight: 0/15 passed, 15 blocked.
- Full source integration in GitHub: not verified.
- Reproducible install/build: blocked.
- MongoDB/API live runtime: unverified.
- Production release: **NO-GO**.

Next: restore package registry/cache access, generate a lockfile from the selected canonical candidate in a clean environment, review dependency changes, run clean frontend/backend builds, start disposable MongoDB/API and execute the live security, tenancy, moderation, privacy, demo-data and browser acceptance suites.
