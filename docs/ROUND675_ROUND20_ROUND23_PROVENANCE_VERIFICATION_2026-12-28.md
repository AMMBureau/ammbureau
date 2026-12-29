# Round675 — Round20 / Round23 recovery artifact verification — 28 December 2026

## Purpose

Record a fresh, reproducible verification of the Round20 source recovery candidate and the Round23 erasure-environment remediation candidate recovered from the AMMB Library. This is a provenance checkpoint, not an application-source integration or production acceptance.

## Exact artifacts inspected

| Artifact | Size | SHA-256 | ZIP integrity |
|---|---:|---|---|
| `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip` | 1,311,792 bytes | `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e` | PASS; 235 entries, no CRC error |
| `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip` | 1,342,554 bytes | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | PASS; 250 entries, no CRC error |

## Round20 manifest verification

The Round20 candidate contains `SOURCE_FILE_MANIFEST.json` with 234 file entries. All 234 files were checked against the manifest's recorded byte sizes and SHA-256 digests:

- Missing entries: **0**
- Size/hash mismatches: **0**
- ZIP CRC failure: **none**
- Candidate archive digest: exact match to the previously recorded candidate digest.

The manifest records the original source archive:
- Original archive: `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip`
- Original archive SHA-256: `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`

This confirms integrity of the recovered candidate against its own manifest. It does not independently re-verify the original source archive bytes, nor prove that Round20 is the correct final canonical version.

## Round23 patch verification

The Round23 ZIP contains `ammb-round21-next/ROUND23_PATCH_MANIFEST.json`. Its patch metadata identifies the same original Round20 archive SHA-256 above as its base and defines three changed/new files:

| Path | Manifest size | Hash verification | Relationship |
|---|---:|---|---|
| `.env.example` | 2,282 bytes | PASS | Present in Round20; changed |
| `package.json` | 5,639 bytes | PASS | Present in Round20; changed |
| `scripts/erasure-env-config-tests.mjs` | 1,003 bytes | PASS | New relative to Round20 |

All three files match the patch manifest's exact size and SHA-256. The Round20 `SOURCE_FILE_MANIFEST.json` remains unchanged in the Round23 candidate. The Round23 ZIP SHA-256 is `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.

## Reconciliation decision

- The Round20 candidate is now **artifact-integrity verified** against its preserved manifest.
- The Round23 patch is now **patch-integrity verified** against its own manifest and explicit base archive identity.
- The three-file patch is a bounded candidate delta; it is not a full canonical merge of later security work.
- Do not copy the Round20 or Round23 application tree onto `main`.
- Preserve the Round23 erasure defaults: `ERASURE_EXECUTION_ENABLED=false` and `ERASURE_POLICY_APPROVED=false`. Configuration values cannot create legal approval or authorize destructive execution.
- The candidate still lacks a committed supported dependency lockfile; earlier candidate evidence records missing dependencies, blocked `vite/client` build, and runtime preflight blockers. This checkpoint does not claim a successful install, build, server start, MongoDB runtime or E2E test.
- The 143 divergent normalized paths across the broader preserved archive collection remain a separate lineage-resolution task. Round20 manifest integrity does not resolve those conflicts.
- Iteration16 concurrency/security deltas must be independently mapped to candidate paths and tests before a review candidate can be promoted.

## Parallel workstream consequences

1. **Source recovery:** use the verified Round20 manifest as a trusted integrity baseline for subsequent per-file comparison, not as automatic authority over later versions.
2. **Round23 remediation:** preserve the three-file patch as a separate manifest-backed delta; verify its effects in an isolated working copy.
3. **Iteration16 security:** reconcile tenant isolation, concurrency/index preflight, auth/CSRF, audit and data-rights deltas against the Round20/23 candidate before integration.
4. **Build reproducibility:** recover the dependency and lockfile lineage as a compatible set; do not generate a lockfile from guessed dependency versions.
5. **Application integration:** prepare a review branch only after the source-selection manifest, security disposition and reproducible build are available.

## Status

| Gate | Status |
|---|---|
| Round20 ZIP integrity | PASS |
| Round20 234-entry source manifest | PASS |
| Round23 ZIP integrity | PASS |
| Round23 3-entry patch manifest | PASS |
| Exact base archive identity recorded in patch | PASS |
| Broader archive conflict resolution | OPEN |
| Iteration16 security reconciliation | OPEN |
| Reproducible dependency installation | BLOCKED / NOT VERIFIED |
| Full application production build | BLOCKED / NOT VERIFIED |
| Live API / MongoDB / browser E2E | NOT VERIFIED |
| Canonical application source integration | NOT DONE |
| Production release | **NO-GO** |

No secrets, credentials, member data, external services or production systems were accessed or changed in this verification.


## Round23 offline verification rerun (28 December 2026)

The extracted Round23 candidate was tested in an isolated working directory using Node.js v22.16.0 and npm 10.9.2:

- `npm run test:offline`: **246 passed, 0 failed, 0 skipped**.
- JavaScript syntax checks: **71 files checked, 0 failures**.
- `npm run build`: **BLOCKED**, exit 2; TypeScript reports `TS2688: Cannot find type definition file for 'vite/client'`.
- `npm run runtime:preflight`: **0/15 passed, 15 blocked**. Project-local Vite, TypeScript, React, React DOM, Express, Mongoose, Vitest and tsx are absent; supported dependency lockfile is absent; Docker, Podman, mongod, mongosh and ClamAV are unavailable; npm registry DNS returned `ECONNREFUSED`.

The 246 passing tests are candidate-local offline contract/security tests only. They do not prove TypeScript compilation, production bundling, API startup, database behavior, HTTP runtime security, provider delivery, browser E2E or production readiness. The build and runtime blockers remain open and are not waived by the offline test result.
