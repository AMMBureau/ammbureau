# Round436 — Source Archive Recovery and Reconciliation Evidence Refresh
Date: 2026-12-21
Repository: https://github.com/AMMBureau/ammbureau
Status: evidence verified; canonical application integration still incomplete.

## 1. Recovered handoff integrity
The Library handoff `AMMB_autonomous_finished_deliverables_2026-12-02_COMPLETE.zip` was materialized for verification.

- Bundle size: 88,704,592 bytes.
- Bundle SHA-256: `86a89c83fd876396d5eadb708fc816469b84731081b740684976225f20d29171`.
- Outer ZIP entries: 89 (85 nested source ZIPs plus handoff metadata).
- Nested source ZIPs: 85.
- Every nested ZIP SHA-256 matched its row in `archive_manifest_85.csv`.
- Every nested ZIP passed CRC/integrity validation.
- Aggregate inventory: 10,931 file entries (including repeated paths), 376 normalized distinct paths, 321 paths shared by multiple archives, 143 paths with divergent content, and 55 paths appearing in only one archive.
- The conflict inventory contains 143 records; the single-archive inventory contains 55 records; the machine-readable reconciliation summary matches these counts.

This validates the preserved handoff and its source archive bytes. It does not identify a canonical application tree or prove that every candidate module is production-correct.

## 2. Round20 candidate verification
Original source archive:
- Name: `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip`
- SHA-256: `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`
- ZIP manifest entry count: 244.
- Extracted candidate archive: `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip`
- Extracted candidate SHA-256: `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e`
- Candidate contents: 233 original project files plus two recovery metadata files.
- Runtime used for fresh offline test: Node v22.16.0, npm 10.9.2.
- `npm run test:offline`: **244 passed, 0 failed, 0 skipped** (reproduced 21 December 2026 in the isolated candidate).
- `npm run build`: blocked with TS2688, missing `vite/client` type definitions.
- No supported package lockfile exists in this candidate.

## 3. Iteration16 candidate verification
- Archive: `AMMBureau_iteration16_recovery_2026-11-29.zip`
- SHA-256: `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`
- ZIP manifest entry count: 176.
- Extracted workspace: 163 project files.
- `npm run test:offline` was freshly executed in the isolated Iteration16 workspace: 126 passed, 0 failed, 0 skipped, across the four command groups defined by its script.
- No supported package lockfile exists in this candidate.
- No full dependency installation, TypeScript/Vite build, MongoDB/API runtime or browser E2E was established.

The Round20 and Iteration16 results are archive-specific. They are not one combined integration-suite pass.

## 4. Direct Round20 versus Iteration16 source comparison
A path/hash comparison of the two recovered candidate workspaces found:

| Comparison | Count |
|---|---:|
| Round20 project files | 233 |
| Iteration16 project files | 163 |
| Shared normalized paths | 114 |
| Shared paths with identical content | 48 |
| Shared paths with divergent content | 66 |
| Round20-only paths | 119 |
| Iteration16-only paths | 49 |

The 66 divergent shared paths include `package.json`, `src/App.tsx`, `src/lib/api.ts`, `server/index.ts`, authorization, security, account/member/Wali/verification models, tests and documentation.

Both package manifests declare the same principal runtime and development dependency ranges, but their scripts differ. In particular, Iteration16's server build explicitly copies selected runtime modules, while Round20's build script copies all `server/*.mjs`. This is a release/build behavior difference requiring explicit reconciliation.

Do not select source by file size, timestamp, archive order or apparent recency. Do not blind-overlay either candidate. Resolve each divergent security-sensitive file against its tests, dependency/API callers, route registration, model indexes and source lineage.

## 5. Dependency and build blocker reproduced
A fresh `npm view vite version` attempt from the isolated Round20 workspace failed because DNS resolution for `registry.npmjs.org` returned `EAI_AGAIN`. No lockfile was generated. The full candidate build still fails at the missing `vite/client` type definitions because project dependencies are not installed.

Do not fabricate a lockfile or combine a package manifest with a lockfile from a different snapshot. Once registry access or a verified offline package cache is available, install the reconciled manifest in a clean environment, generate a lockfile with recorded Node/npm versions, and run clean client/server builds.

## 6. Reconciliation decision
- Round20 is a reproducibly tested, substantial full-stack source candidate; it is **not** declared canonical.
- Iteration16 contains additional security/privacy and test work; it is **not** a complete replacement for Round20.
- Preserve both source archives and their hashes.
- Treat the 66 shared divergent paths as a controlled merge queue. Resolve authentication, tenant isolation, authorization, CSRF, privacy, data-rights, Wali, moderation, evidence and deployment files before general UI consolidation.
- Reconcile package scripts, TypeScript configurations, runtime module copying, environment variable inventory and route/model registrations as a coherent set.
- Build the resulting source tree on a dedicated review branch and record provenance for each selected file.
- Keep later recovery payloads (including Round72–76 and Round129–131) as separate evidence/replay tasks; do not assume this 85-archive handoff contains every later payload.

## 7. Canonical repository and release status
Current main at this report: `4d3b88388840ab3038313ca7bdb45912ecbfcee8`.

Recent merged work includes:
- #431 notification preference lifecycle hardening.
- #432 saved-search lifecycle hardening.
- #433 account-security lifecycle hardening.
- #434 global research/status refresh.
- #435 member-consent ledger hardening.
- #436 Wali invitation lifecycle hardening.
- #437 Uganda privacy/Wali/trust-safety research.
- #438 notification outbox attempt/retry bounds.

These are isolated frontend/domain contract and documentation changes. They do not constitute importing the Round20/Iteration16 application tree or proving live backend integration.

**PRODUCTION NO-GO.** Canonical source reconciliation, reproducible full-stack install/build, authenticated runtime, live database/security/E2E and deployment/backup acceptance remain required.
