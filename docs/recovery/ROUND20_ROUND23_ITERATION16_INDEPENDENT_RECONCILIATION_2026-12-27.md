# Round20 / Round23 / Iteration16 — independent source archive reconciliation

**Date:** 27 December 2026  
**Scope:** Independent re-materialization, archive integrity, path/hash comparison and offline test replay.  
**Disposition:** Evidence only. No application source is promoted or overlaid into canonical `main`.

## 1. Exact artifacts and integrity

| Artifact | Bytes | SHA-256 | ZIP entries | CRC |
|---|---:|---|---:|---|
| `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip` | 1,311,792 | `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e` | 235 | PASS |
| `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip` | 1,342,554 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | 250 | PASS |
| `AMMBureau_iteration16_recovery_2026-11-29.zip` | 1,700,529 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | 176 | PASS |

All three files were independently SHA-256 hashed and passed Python ZIP CRC validation after retrieval from the project Library. The Round20 candidate's embedded source manifest preserves the original source archive fingerprint `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`.

## 2. Round23 parent and overlay verification

The Round23 candidate contains the Round20 source tree under `ammb-round21-next/`, with its original `SOURCE_FILE_MANIFEST.json` preserved. The separate `ROUND23_PATCH_MANIFEST.json` declares the Round20 parent fingerprint and three changes:

| Path | Bytes | SHA-256 |
|---|---:|---|
| `.env.example` | 2,282 | `056964bd1b3681ceb28d65342ab7f618d9c17d6248e371e3438a35e306d83887` |
| `package.json` | 5,639 | `c4f2e5cfe6db76febd08e7997fcd0f68a4c850efe7785e254eb151c8bcbdd500` |
| `scripts/erasure-env-config-tests.mjs` | 1,003 | `5cf77d67d8373171d7893e3706cee2e72fddd873a65f878d5d77a1f64fba7872` |

Independent comparison found all 234 paths in the preserved Round20 source manifest in the Round23 tree. The only two content differences among those parent paths are the declared `.env.example` and `package.json` overlays; both match the patch manifest. The additional test file also matches its declared byte length and SHA-256. No unexplained missing parent path or overlay hash mismatch was found.

## 3. Round20 versus Iteration16 file-level comparison

Comparison uses the 233 Round20 application-source paths (excluding the recovery notice and manifest) against the 163 files in the extracted Iteration16 workspace.

| Comparison | Count |
|---|---:|
| Round20 application-source files | 233 |
| Iteration16 workspace files | 163 |
| Shared paths | 114 |
| Byte-identical shared paths | 48 |
| Byte-divergent shared paths | 66 |
| Round20-only paths | 119 |
| Iteration16-only paths | 49 |

Representative high-impact divergence:

| File | Round20 | Iteration16 |
|---|---|---|
| `src/App.tsx` | 101,960 bytes; SHA-256 `e55c5dd16207d0d931abd635fd2d25c27200d5b0d79a2bb7a682205dafa82c3f` | 80,969 bytes; SHA-256 `50351a39d68451fefea83a5696edf5a0c8dd45ef45cf1e2fb0e32ab189d6afc6` |
| `package.json` | SHA-256 `c7e174233111d3342ee8dac83200e2b5976f4562146d9762c3f5136ee93e77f5` | SHA-256 `ebd5805892356ba205c3a19926a7cfa46bdd7d53119bb71e0503275faddcfb76` |
| `server/index.ts` | 160,340 bytes; SHA-256 `0e00d003725faf2ef461b97b289eb599cade47aba7988dfc9dd16d2eb32eeda0` | 109,204 bytes; SHA-256 `4f89acd9d068ba6387f8b16af0d38dabfa1f91f1e6dd81be770a129c130d3522` |

The divergence confirms that neither snapshot can be copied wholesale over the other. The 66 divergent shared paths require function/contract-level semantic review, with particular attention to authentication/session/MFA, tenant context, authorization, privacy/data-rights, audit, concurrency, demo-data lifecycle and complete frontend workflows. Existing Round441/Round244 triage remains supporting analysis, not a substitute for exact path decisions and sequential patch replay.

## 4. Independent offline test and build replay

| Candidate | Command | Result |
|---|---|---|
| Round20 | `npm run test:offline` | 244 passed, 0 failed, 0 skipped |
| Round23 | `npm run test:offline` | 246 passed, 0 failed, 0 skipped |
| Iteration16 | `npm run test:offline` | 126 passed, 0 failed, 0 skipped |

Each candidate's `npm run build` was also re-run in the isolated extracted workspace. All three stop at TypeScript TS2688: `Cannot find type definition file for 'vite/client'`. No dependency installation was completed and no lockfile was generated. Offline test passes are candidate-specific; they are not an integrated application test, live API/database test or production build.

## 5. Round68 archive availability check

A recursive Library metadata listing returned 342 file items. It contained `ROUND68_VERIFICATION_SUMMARY.md`, but no filename identifying the separately specified 322-file Round68 tenant-lifecycle archive. This bounded inventory observation does not treat the summary as the archive payload. The target fingerprint previously recorded for that distinct payload is `6c8f5c590530de712af8a65976239d2bee12c3a19946a701eb2e8a0961774ad4`; its actual bytes remain unverified/unlocated in this check.

## 6. Integration decision and next actions

1. Preserve all three archives unchanged with their hashes and manifests.
2. Maintain Round20 as a comparison baseline only; do not promote it without complete path/function reconciliation.
3. Review all 66 divergent shared paths and all Round20-only/Iteration16-only paths against the 97-requirement register and current tenant/privacy/security contracts.
4. Verify every later patch's exact payload, declared parent, hash, and sequential replay before applying it to a candidate.
5. Restore a trusted dependency installation path, resolve `vite/client` in the candidate's own dependency graph, and then run clean install, client/server typechecks, full build and integrated tests.
6. Run disposable MongoDB/API/browser and authenticated staging acceptance only after the canonical source graph is selected.
7. Keep branch protection, transactional audit/outbox, data-rights execution, MAC vault/deployment, Telegram provisioning and full frontend integration as separate release gates.

**No candidate source was copied into canonical application paths by this report.** Production remains **NO-GO**.
