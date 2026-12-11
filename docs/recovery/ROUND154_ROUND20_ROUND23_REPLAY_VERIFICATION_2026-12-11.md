# Round154 — Round20 source recovery and Round23 patch replay verification

**Date:** 11 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Disposition:** isolated candidate verification only; no application source imported into canonical `main`.

## Recovered artifacts and integrity

- Round20 recovery candidate ZIP: `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip`
- Round20 candidate ZIP SHA-256: `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e`
- The candidate's embedded source manifest identifies the original nested source archive SHA-256 as `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`.
- Independently checked all **234** paths in `SOURCE_FILE_MANIFEST.json`: zero missing paths and zero size/SHA-256 mismatches. ZIP CRC test passed.
- Round23 patch ZIP SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.
- The Round23 patch manifest identifies the same original nested source archive hash. All three patch payloads (`.env.example`, `package.json`, `scripts/erasure-env-config-tests.mjs`) matched their declared sizes and SHA-256 hashes.
- The patch was applied only to a separate extracted working copy. The original archive and its embedded source manifest were preserved unchanged.

## Fresh verification on the isolated Round20 + Round23 candidate

| Check | Result | Boundary |
|---|---:|---|
| Round20 source manifest | 234/234 verified | Exact archive payload bytes |
| Round23 patch payloads | 3/3 verified | Exact patch manifest bytes |
| ZIP CRC | PASS | Archive integrity only |
| `npm run test:offline` | **246 passed, 0 failed, 0 skipped** | Offline contract/security tests only |
| `npm run build` | BLOCKED | `TS2688: Cannot find type definition file for 'vite/client'` |
| Runtime preflight | **0/15 passed; 15 blocked** | Dependencies, lockfile, runtime tools and registry unavailable |

The runtime preflight specifically reports missing project-local Vite, TypeScript, React, React DOM, Express, Mongoose, Vitest and tsx; no dependency lockfile; Docker, Podman, mongod, mongosh and clamscan unavailable; and npm registry DNS `ECONNREFUSED`.

## Safety and integration decision

- The Round23 erasure environment defaults remain fail-closed: `ERASURE_EXECUTION_ENABLED=false` and `ERASURE_POLICY_APPROVED=false`. This patch does not authorize destructive erasure or implement processor/backup deletion.
- The candidate is not a canonical merge of the 85-archive history. The full reconciliation inventory still records 143 divergent normalized paths. Do not overlay snapshots or import this candidate wholesale.
- No live MongoDB/API, live HTTP security, browser E2E, accessibility, deployment, backup/restore or production acceptance is claimed.
- GitHub `main` remains documentation/recovery-only; this report does not change that state.

**Release decision: NO-GO.** Continue file-by-file source lineage reconciliation, then restore deterministic dependencies and complete clean builds and live disposable-runtime acceptance before considering application-source integration.
