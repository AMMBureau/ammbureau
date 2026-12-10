

## Round132 — independent Round20 source-candidate reproduction — 10 December 2026

- Re-materialized the complete 88,704,592-byte preservation bundle from the Library and validated its ZIP CRC: 89 entries, no corrupt member. The bundle contains the Round20 and Iteration16 source archives; it is a preservation bundle, not a canonical merged source tree.
- Independently verified Round20 archive SHA-256: `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`; Iteration16 archive SHA-256: `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`. Both nested ZIPs pass CRC validation.
- Extracted Round20 into an isolated workspace: 233 project files. `package.json` parses; no `.env`, PEM, private-key or obvious secret-named files were found by the basic filename scan. This is not a comprehensive secret scan.
- Fresh Round20 `npm run test:offline`: **244 passed, 0 failed, 0 skipped**. Fresh Node syntax checks: **70 JavaScript/MJS files, 0 syntax errors**.
- Recompared Round20 with Iteration16: 114 common normalized paths, 48 byte-identical, 66 divergent; 119 Round20-only and 49 Iteration16-only. This independently reproduces the prior no-overlay conclusion; the snapshots must not be merged by blind copy.
- Round20 `npm run runtime:preflight`: **0/15 passed; 15 blocked** (project dependencies and lockfile absent; Docker, Podman, MongoDB tools and ClamAV unavailable; npm registry DNS returned `ECONNREFUSED`). The Round20 package has no `audit:source` script. No TypeScript/Vite build, live API/database, browser E2E or deployment pass is claimed.
- No application source was imported into canonical `main`; this validation is candidate evidence only. The later Round23+ patch lineage and known missing Round24–30 payloads remain separate blockers; do not apply later deltas directly to Round20.
- Production remains **NO-GO** and 0/97 requirements production-certified. This record does not change the release decision.
