# Round288 — product-source candidate branch versus canonical main

**Date:** 20 December 2026  
**Candidate branch:** `frontend/round23-product-source-candidate-2026-12-19`  
**Comparison base:** canonical `main` after PR #227 (`8fe94969d8e5fc46560a5bbc79ff5d948fac0ce4`)  
**Decision:** do not merge the candidate branch wholesale.

## 1. What the candidate branch actually contains

The branch has `frontend/` and `server/` directories, but it is not the complete Round23 application snapshot:

- `frontend/src/App.tsx` is 10,513 bytes, not the approximately 102 KB `src/App.tsx` recorded in the original Round23 source archive.
- `frontend/src` contains only App, main, navigation helper/declaration and CSS; it has no component directory.
- `server/` contains six helper/declaration files and a `models/` directory. It has no `server/index.ts` bootstrap, routes, services, workers or complete API runtime.
- The repository root has no `package.json`, root lockfile or root TypeScript project. `frontend/package.json` and `frontend/package-lock.json` describe only the preview workspace.
- Its own Round182 report explicitly says the preview shell is not the recovered application and must not be merged as whole-frontend integration.

Therefore this branch is a preview/source-foundation snapshot with historical documentation, not the missing full Round23 frontend/backend archive.

## 2. Exact directory-tree comparison against main

GitHub directory entries were compared by path and Git blob SHA.

| Directory | Main entries | Candidate entries | Differences observed |
|---|---:|---:|---|
| `frontend/` | 8 | 8 | `src/` and `tests/` trees differ |
| `frontend/src/` | 11 | 5 | Candidate lacks main's country catalogue and Discover preference modules/tests; App, navigation and styles differ |
| `server/` | 8 | 7 | Main has `activeRequestIndexPreflight.mjs`; member privacy, tenant context, tenant query safety and validation files differ |
| `server/models/` | 26 | 26 | Only `Member.ts` differs by blob SHA |
| `scripts/` | 6 | 4 | Candidate lacks active-request index preflight and Round286 artifact verifier; tenant model/query tests differ |

Selected exact Git blob comparisons:

- Main `frontend/src/App.tsx`: `bbbe295fc628bb10c1736b0ffa5cf8eb72e56d2e`; candidate: `47b3a180e1485dd98a44195a33e81d8ab8110f3d`.
- Main `server/tenantContext.ts`: `14e26b53f680ac9754801a2a4b57e93e82cbcb2e`; candidate: `4080812620d0c9032894495cbd89b27fe826d423`.
- Main `server/tenantQuerySafety.mjs`: `c68f586d5e8e7fd4d6fedd4fe4621c8547c85556`; candidate: `4a27c23ed75d318898c2142e00edff56ed8334d6`.
- Main `server/models/Member.ts`: `ccf98a06e96f9b596efbedad44e8e86466acb2e4`; candidate: `2693b7f6f981a730f1f18de44963fef590bad3e1`.
- Main `frontend/src/navigation.mjs`: `7283ba394f4aa8e29256dff7b2fffc7f78608c31`; candidate: `d17b9d59760ecd25ad1ddfecb22bb184325d2391`.

These are byte-level differences, not approval to overwrite either side. Current main contains later country-catalogue, Discover preference, tenant/privacy and index-preflight changes absent from the candidate snapshot.

## 3. Source-lineage decision

1. Retain canonical main's later tenant/privacy hardening and preview navigation/accessibility work.
2. Do not copy the candidate's older App, navigation, CSS, tenant context, tenant-query helper, Member model or contract tests over main.
3. Recover the exact Round23 source archive and reconcile it file-by-file against Round20, Iteration16 and all later security/MAC changes; preserve alternate versions and record keep/port/adapt/reject decisions.
4. Import complete product frontend/backend only from a verified candidate whose exact parent, manifest and patch chain are replayable. Do not promote this branch as the full application.

## 4. Verification boundary

This was a GitHub tree/blob comparison and review of the branch's own Round182/183 and recovery-comparison reports. It did not build or run the branch, did not execute API/database/browser tests, and did not verify live authenticated workflows. The branch's historical candidate test claims remain separate from canonical-main CI.

**Production remains NO-GO.** The complete authenticated AMMB frontend/backend, root dependency graph, server bootstrap, live API/database, autonomous-agent lifecycle and MAC/MAD deployment control plane remain outstanding.
