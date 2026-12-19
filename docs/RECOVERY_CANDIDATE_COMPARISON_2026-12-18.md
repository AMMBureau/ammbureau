# AMMB Recovery Candidate Comparison and Revalidation — 18 December 2026

Repository: https://github.com/AMMBureau/ammbureau  
Execution branch: work/whole-project-operationalisation-2026-12-16  
Status: candidate-only verification; no application integration or live deployment claimed.

## Exact artifacts and provenance

| Candidate | Exact archive | SHA-256 | ZIP integrity |
|---|---|---|---|
| Round20 lineage base | AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip | 2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed | PASS |
| Round23 patch candidate | AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip | 84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471 | PASS |
| Iteration16 recovery | AMMBureau_iteration16_recovery_2026-11-29.zip | 86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4 | PASS |

All three archives were independently extracted and CRC-checked. The Round20 archive was extracted from the preserved complete handoff bundle; its SHA-256 matches the Round23 patch manifest's declared base hash. Do not confuse the separate `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip` Library artifact with this exact Round20 lineage base.

## Normalized source-tree comparison

Paths were normalized by removing each archive's workspace root, then file SHA-256 values were compared.

| Candidate | Files |
|---|---:|
| Round20 | 233 |
| Round23 | 239 |
| Iteration16 | 163 |

Round20 → Round23:
- 233 shared paths.
- 231 byte-identical.
- 2 divergent: `.env.example`, `package.json`.
- 6 Round23-only paths: recovery notice, Round23 patch manifest, source manifest, Round22 reconciliation document, Round23 erasure-defaults document, and erasure environment regression test.
- The Round23 patch manifest explicitly names the Round20 SHA-256 above and records the three patch changes, including the added regression test.

Round20 → Iteration16:
- 114 shared paths; 48 byte-identical and 66 divergent.
- 119 Round20-only paths; 49 Iteration16-only paths.
- The 66 divergent paths and 49 Iteration16-only paths require security-aware review. No automatic overlay is approved.

Round23 → Iteration16:
- 114 shared paths; 48 byte-identical and 66 divergent.
- 125 Round23-only paths; 49 Iteration16-only paths.

Provisional decision: Round23 remains the best evidenced base because its patch manifest explicitly binds it to the verified Round20 base and its patch scope is small and auditable. This is not authorization to integrate until the exact Round68 payload and later security lineage are reconciled.

## Offline candidate test revalidation

Environment: Node.js v22.16.0, npm 10.9.2. No project dependencies were installed; the executed suites use the candidates' dependency-free Node test scripts.

### Round23
Command: `npm run test:offline`  
Result: **246 passed, 0 failed, 0 skipped**.

### Iteration16
Command: `npm run test:offline`  
Result, across the four chained test groups:
- 102 passed, 0 failed.
- 9 passed, 0 failed.
- 6 passed, 0 failed.
- 9 passed, 0 failed.
- **Combined: 126 passed, 0 failed.**

These are offline candidate checks only. They do not prove dependency installation, production build, live API/database, browser E2E, authenticated workflows, deployment, or runtime tenant isolation.

## Reproduced build and runtime blockers

On the Round23 candidate:
- `npm run runtime:preflight`: **0/15 passed; 15 blocked**.
- Project-local packages missing: Vite, TypeScript, React, React DOM, Express, Mongoose, Vitest and tsx.
- Dependency lockfile absent.
- Docker, Podman, mongod, mongosh and ClamAV unavailable.
- npm registry DNS returned `ECONNREFUSED`.
- `npm run build`: blocked with `TS2688: Cannot find type definition file for 'vite/client'`.

Do not fabricate a lockfile or claim a clean build. Restore registry access or a verified dependency cache, install from the authoritative manifest, generate and review a genuine lockfile, then run clean frontend and backend builds.

## Outstanding source and release blockers

1. Recover the exact Round68 322-file payload and verify it against the checksum recorded in PR #99. It is not present among the 85 original archives in the inspected complete handoff.
2. Reconcile all 66 Iteration16 divergent paths and 49 Iteration16-only paths, prioritizing authentication, authorization, tenant scope, privacy/erasure, moderation, demo-data controls, dependencies and route registration.
3. Reconcile Round38/Round39 and all later security changes before source promotion.
4. Integrate the reviewed full frontend and backend on a dedicated application branch; retain candidate snapshots, manifests and alternate versions.
5. Restore deterministic dependency installation; resolve Vite/TypeScript and Node typings; pass clean frontend/backend builds.
6. Verify disposable MongoDB/API runtime, live auth/session/MFA, route authorization, cross-tenant negative tests, CSRF/CSP/rate limiting, and transactional audit behavior.
7. Complete browser E2E and accessibility for member, Wali, moderator, tenant-admin and super-admin journeys.
8. Complete privacy erasure executor and downstream/backup propagation; keep destructive erasure disabled until approved.
9. Complete messaging/media, notifications, moderation evidence/appeals, chapters, billing/entitlements, MAC, MAD and autonomous agent runtime.
10. Deploy to authenticated staging; verify provider adapters, TLS, secret injection, monitoring, backups, restore and rollback.

## Release decision

**Production remains NO-GO.** No integrated application, live authenticated deployment, or production-ready lifecycle is claimed by this record. Each capability must be marked separately as implemented, integrated, tested, and operational, with evidence for each state.
