# Round 56 — fresh Round20 recovery candidate reproduction

**Date:** 4 December 2026  
**Repository target:** https://github.com/AMMBureau/ammbureau  
**Candidate:** `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip`  
**Candidate SHA-256:** `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e`  
**Production decision:** **NO-GO**

## Scope and provenance

The Round20 ZIP was retrieved from the user's AMMB Library handoff folder and materialized into an isolated workspace. Its SHA-256 exactly matches the adjacent stored checksum file. The archive's own recovery notice identifies its parent archive SHA-256 as `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` and labels the extracted tree as candidate-only.

No files were overlaid onto another source tree or onto GitHub `main`. No application source was pushed to the repository.

## Fresh verification

| Check | Result | Scope |
|---|---:|---|
| Candidate ZIP SHA-256 | PASS | Exact match to stored checksum |
| `npm run test:offline` | **244 passed, 0 failed, 0 skipped** | Isolated Round20 candidate |
| Node syntax checks | **70/70 passed** | `.js` and `.mjs` under scripts/server/src |
| TypeScript/Vite build | BLOCKED | TS2688: missing `vite/client` type definitions |
| Dependency installation | BLOCKED | `npm install --ignore-scripts --no-audit --no-fund --fetch-retries=0 --fetch-timeout=20000` exceeded the 90-second execution limit |
| Lockfile | NOT GENERATED | No lockfile was present or created |
| `node_modules` | ABSENT | Install did not complete |
| MongoDB/API runtime | NOT RUN | No disposable DB or live service verification |
| Browser E2E/deployment | NOT RUN | No runtime certification |

## Source inventory observations

- The archive contains a 234-entry `SOURCE_FILE_MANIFEST.json`.
- The extracted workspace contains 64 Markdown documents and 24 DOCX documents at the inspected depth.
- The candidate package manifest declares React 18, Express 4, Mongoose 8, Vite 6 and TypeScript 5.7 dependencies, but the environment could not retrieve dependencies.
- This fresh 244-test result reproduces the Round20 baseline only. It is not the Round52 patched candidate's 249-test result and must not be conflated with it.

## Important source-selection boundary

Round20 and Iteration16 remain materially divergent candidate lineages. Prior archive comparison found 114 shared normalized paths, 66 of them divergent, plus 119 Round20-only and 49 Iteration16-only paths. The recovered Round20 candidate does not resolve that conflict. The Round52 cleanup remediation remains a separate candidate patch and must be applied only after provenance-based source selection and patch applicability checks.

## Next actions

1. Retrieve and independently verify the exact Round52 patched candidate and patch artifact; apply only to a fresh copy and reproduce 249/249 tests.
2. Retrieve any later full-source candidate payloads and compare per-file hashes against Round20, Iteration16 and the 85-archive manifest. A checksum manifest without its payload is not source evidence.
3. Produce a provenance decision for every divergent path; preserve both alternatives and explain each selected version.
4. Restore a verified npm registry/cache, install dependencies reproducibly and generate a lockfile only after a successful clean install.
5. Pass client/server build, disposable MongoDB/API, evidence-storage/ClamAV, tenant-boundary, MAC lifecycle, browser E2E and deployment gates.
6. Import reconciled application source only through a dedicated PR after branch protection is enabled.

## Governance

- This report is an evidence-only documentation change on a review branch.
- It does not certify the candidate as canonical, complete, secure at runtime, or production-ready.
- Requirements inventory remains 97 rows; production-certified remains 0/97.
- Production remains **NO-GO**.
