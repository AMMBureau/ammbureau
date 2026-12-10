# Round141 — Round20 source-candidate recovery and independent reproduction

**Date:** 10 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Branch:** main  
**Status:** isolated recovery candidate verified; not integrated into canonical application source.

## Recovered preservation artifacts

The Library handoff folder `/AMMB Autonomous Handoff 2026-12-02` contains:
- `AMMB_autonomous_finished_deliverables_2026-12-02_COMPLETE.zip` — 88,704,592 bytes.
- `archive_manifest_85.csv` and `SHA256SUMS_85.txt`, describing 85 distinct original project archives.
- `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip` — 1,311,792 bytes.
- The preservation bundle also contains the original Round20 source archive and the Iteration16 recovery archive.

The complete handoff ZIP independently passed CRC validation (89 entries; no corrupt member). Its SHA-256 is `86a89c83fd876396d5eadb708fc816469b84731081b740684976225f20d29171`.

## Round20 provenance and file-level verification

- The original nested source archive `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip` was extracted from the handoff bundle and independently hashed to `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`, matching the candidate notice and embedded source manifest.
- The original nested ZIP passed CRC validation and contains 244 ZIP entries.
- The standalone Round20 candidate ZIP has SHA-256 `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e`; it passed CRC validation.
- Its `SOURCE_FILE_MANIFEST.json` contains 234 file records. Every candidate file matched the manifest's exact byte count and SHA-256: **234/234**.
- Compared with the original nested Round20 archive, **233/233 original source files match byte-for-byte**. The sole additional file is `RECOVERY_CANDIDATE_NOTICE.md`, which records candidate-only status and provenance.
- Candidate source inventory: `src/` 11 files; `server/` 69 files; `client/`, `api/`, `apps/`, and `packages/` 0 files. This is a Vite/React client plus Express/Mongoose server layout; it is not a claim that every planned module is implemented.
- No `.env` file or supported dependency lockfile is present. No dependency installation was attempted.

## Independent verification performed in an isolated workspace

- `npm run test:offline`: **244 passed, 0 failed, 0 skipped**.
- Node syntax checks across `scripts/`, `server/`, and `src/`: **70 checked, 0 failed**.
- `npm run runtime:preflight`: **0/15 passed; 15 blocked**. Missing local dependencies and lockfile; Docker, Podman, MongoDB tools and ClamAV are unavailable; npm registry DNS returned `ECONNREFUSED`.
- `npm run build`: **BLOCKED** at TypeScript `TS2688`, missing `vite/client` type definitions because dependencies are not installed.
- No live MongoDB/API, tenant-boundary runtime, browser E2E, malware-scanner, deployment, or backup/restore verification is claimed.

## Integration decision

This is a substantial recovered application-source candidate, not a verified canonical successor to current `main`. The preserved archive collection contains divergent historical snapshots (the prior reconciliation catalogued 143 conflicting normalized paths), and the later Round23+ patch chain has separate missing-parent/payload problems. The Iteration16 recovery archive is also preserved and must be reconciled rather than overlaid blindly.

Therefore:
- Do not copy this candidate directly over `main`.
- Do not replay Round31–38 deltas onto it without proving the exact parent chain.
- Use a separately identified review candidate and perform file-by-file provenance/security reconciliation, including the known Round20/Iteration16 drift.
- Restore reproducible dependency installation and a clean build, then complete disposable MongoDB/API, cross-tenant negative, moderation, privacy, MAC demo-data, browser E2E and deployment/restore acceptance before production.

**Canonical main still has no integrated application source under `src/`, `server/`, `client/`, `api/`, `apps/`, or `packages/`. Production remains NO-GO.**


## Iteration16 comparison addendum — independently recomputed

The preserved Iteration16 ZIP was re-extracted directly from the 85-archive handoff bundle and its bytes re-hashed. It has SHA-256 `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`, 176 ZIP entries, and passes CRC validation. Normalizing its workspace root and comparing its 163 files against the 233 original Round20 source files yields:

- Common paths: **114**
- Byte-identical common paths: **48**
- Divergent common paths: **66**
- Iteration16-only paths: **49**
- Round20-only paths: **119**

Material divergences include `package.json`, `server/index.ts`, authorization, account/member models, notification services, security helpers, tenant context, validation, `src/App.tsx`, and the API client. These are security- and behavior-sensitive files. Neither snapshot can safely be treated as a drop-in overlay for the other. A reviewed file-level reconciliation is required.
