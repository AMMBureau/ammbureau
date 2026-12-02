# AMMB Round 20 Candidate — Reproduced Offline Tests and Runtime Preflight

**Execution date:** 2 December 2026  
**Candidate source:** `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip` from the preserved 85-archive handoff  
**Runtime:** Node v22.16.0; npm 10.9.2  
**Candidate SHA-256:** `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`

## Reproduced offline tests

Command: `npm run test:offline`

**Result:** 244 passed; 0 failed; 0 cancelled; 0 skipped; 0 todo. Node test-runner duration: 3269.661936 ms.

This is a reproduced archive-specific offline contract suite against the extracted Round 20 candidate. It does not establish successful dependency installation, TypeScript/Vite builds, database integration, live HTTP security, browser E2E or production readiness.

## Runtime preflight

Command: `node scripts/runtime-preflight.mjs`

**Result:** 0/15 checks passed; 15 blocked.

Blockers reported:
- Project-local packages missing: Vite, TypeScript, React, React DOM, Express, Mongoose, Vitest and tsx.
- No dependency lockfile was present.
- Docker, Podman, mongod, mongosh and clamscan were unavailable on PATH.
- npm registry DNS returned `ECONNREFUSED`; dependency installation and lockfile generation could not proceed.

## Interpretation and release gate

Offline tests exercise source-level contracts and helpers; they do not substitute for integrated runtime verification. Missing lockfile and unavailable dependencies/tooling prevent reproducible builds and service startup in this environment.

**Production status remains NO-GO.** Next: restore registry/cache access, generate and review a deterministic lockfile, install in a clean environment, run frontend/backend builds, start disposable MongoDB and API, then execute live security, tenant, moderation, erasure, demo-data, browser and operational tests.
