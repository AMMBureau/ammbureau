# Round277 — fresh archive reconciliation and offline test correction

**Date:** 20 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Base:** `main` at `ddf1b4ed8d678e002c9fb8492c8dc005e892dd6e`  
**Decision:** application source promotion remains blocked; production remains **NO-GO**.

## 1. Freshly materialized source artifacts

The three source ZIPs were materialized again from the Library into an isolated working directory, extracted, and checked with ZIP CRC validation. SHA-256 values were independently recomputed:

| Archive | Bytes | Entries | SHA-256 | ZIP CRC |
|---|---:|---:|---|---|
| Round20 | 1,317,096 | 244 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | PASS |
| Iteration16 | 1,700,529 | 176 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | PASS |
| Round23 | 1,342,554 | 250 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | PASS |

Round23's patch manifest declares Round20's exact SHA-256 as its parent. The parent fingerprint matches. The patch manifest declares two modified existing files (`.env.example`, `package.json`) and one added test (`scripts/erasure-env-config-tests.mjs`); all three declared patch payload hashes and sizes match the manifest.

## 2. Normalized source-tree comparison

After stripping archive wrapper directories:

| Candidate | Files |
|---|---:|
| Round20 | 233 |
| Round23 | 239 |
| Iteration16 | 163 |

Round20 vs Iteration16:
- 114 shared paths;
- 48 byte-identical shared paths;
- 66 byte-divergent shared paths;
- 119 Round20-only paths;
- 49 Iteration16-only paths.

Round20 vs Round23:
- all 233 Round20 paths are present;
- 231 are byte-identical;
- 2 existing paths differ, exactly as declared by the Round23 patch manifest;
- Round23 adds 6 paths overall: the one functional test plus three recovery/provenance metadata files and two other Round23 documentation/notice entries.

These are file-level comparisons, not semantic equivalence. The 66 divergent paths still require the per-path decisions documented in [Round244](./ROUND244_ROUND20_ITERATION16_SECURITY_SEMANTIC_TRIAGE_2026-12-19.md). The security regressions already identified there make a wholesale Iteration16 overlay unsafe.

## 3. Fresh exact offline-suite reruns

Node.js v22.16.0 was used. Each candidate's own declared `npm run test:offline` command was executed in its extracted root, without installing dependencies or modifying the archives.

| Candidate | Passed | Failed | Result |
|---|---:|---:|---|
| Round20 | 244 | 0 | PASS |
| Round23 | 246 | 0 | PASS |
| Iteration16 | 126 | 0 | PASS |

Iteration16's command is a four-stage chain (102 + 9 + 6 + 9). All four stages completed successfully. The total is **616 passing test cases across three separate candidate suites**. This is not a single integrated test run and does not certify canonical `main`, the complete application, or live runtime behavior.

**Correction to the previous Round276 summary:** the Iteration16 declared suite is 126/126, not 9/9. The 9-test final stage was only the tail of the chained command output. The independently rerun evidence in this report supersedes that truncated interpretation.

## 4. Fresh production-build attempts

`npm run build` was attempted in all three exact extracted workspaces. Each exited with code 2 before application compilation:

```
error TS2688: Cannot find type definition file for 'vite/client'.
```

No dependency installation succeeded, and no lockfile was generated or fabricated. The clean dependency graph, registry/cache access, and reproducible root install remain unresolved.

## 5. Live canonical-main source check

The GitHub contents API was queried against `main` for:
- `package.json` — NOT FOUND;
- `src/App.tsx` — NOT FOUND;
- `server/index.ts` — NOT FOUND.

The isolated `frontend/` preview workspace must not be confused with the recovered complete application. Its preview CI does not establish that the full recovered product frontend/backend is integrated.

## 6. Safe next implementation sequence

1. Complete the 66-path semantic decisions and 49 Iteration16-only path decisions, preserving later mainline security changes and the full Round20 capability surface.
2. Recover and hash the exact missing Round68 322-file payload and the distinct Round129–131, Round161–163 and Round72–76 patch payloads; do not infer missing bytes from summaries.
3. Produce a complete source provenance register: per path, record candidate hashes, parent, keep/port/adapt/reject decision, dependency relationships, tests and reviewer rationale.
4. Assemble a coherent integration candidate on a dedicated branch. Do not copy the full archive over current main or promote a mixed, unbuildable source tree.
5. Restore the authentic dependency graph, obtain trusted registry/cache access, generate a real lockfile, and pass complete client/server typecheck and production build.
6. Run the entire offline suite plus disposable MongoDB/API, authenticated browser E2E, tenant-isolation, CSRF/CSP/proxy, MFA/session revocation, privacy/erasure, audit/outbox, moderation/evidence and notification concurrency/failure-injection tests.
7. Only then integrate the complete frontend and backend workflows, verify the autonomous agent lifecycle and MAC/MAD deployment control plane in authenticated staging, and complete backup/restore/rollback and release acceptance.

## 7. Release decision

This round makes the archive and offline-test evidence more accurate; it does not integrate application source or certify a live authenticated deployment. Keep **PRODUCTION NO-GO** until every source, build, runtime, security, privacy, agent and deployment acceptance gate passes. Never commit secrets, credentials or member data.
