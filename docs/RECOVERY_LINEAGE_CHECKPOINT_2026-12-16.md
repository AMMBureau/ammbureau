# AMMB recovery lineage checkpoint — 16 December 2026

## Artifacts recovered and integrity

- COMPLETE handoff: `AMMB_autonomous_finished_deliverables_2026-12-02_COMPLETE.zip` (88,704,592 bytes); outer ZIP contains 89 entries and preserves 85 original project ZIP archives.
- Round20 archive: `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip`; SHA-256 `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`; ZIP CRC passed.
- Iteration16 archive: `AMMBureau_iteration16_recovery_2026-11-29.zip`; SHA-256 `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`; ZIP CRC passed.
- Round23 recovery candidate patch: `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip`; SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`; ZIP CRC passed.

## Path-level comparison

- Round20: 233 source files.
- Round23 candidate: 239 source files; 233 paths shared with Round20, 231 byte-identical, 2 changed (`.env.example`, `package.json`), and 6 added (recovery notice, Round23 patch manifest, source manifest, Round22/Round23 docs, erasure env regression test). The Round23 patch manifest identifies the Round20 base hash and records hashes for the 3 source patch changes.
- Iteration16: 163 source files; 114 paths shared with Round20, 48 identical and 66 divergent; 49 paths are unique to Iteration16. No files unique to Round20 were found relative to Iteration16's path set.
- Provisional integration decision: Round23 is the best verified base candidate because its patch manifest explicitly identifies Round20 as its base and the comparison shows only two existing source paths changed plus the erasure regression test and supporting recovery metadata/docs. Iteration16's 49 unique files and 66 divergent versions remain to be classified and reconciled; do not overwrite Round23 automatically. Preserve divergent source versions and review security-sensitive code before promotion.

## Round23 candidate verification performed in this execution

- `npm run test:offline`: **246 passed, 0 failed, 0 skipped** (Node 22.16.0; npm 10.9.2).
- Runtime preflight: **0/15 passed; 15 blocked** (missing local packages, lockfile, Docker/Podman, MongoDB tools, ClamAV; npm registry DNS returned ECONNREFUSED).
- `npm run build`: blocked with `TS2688: Cannot find type definition file for 'vite/client'`.
- These are candidate-specific offline tests only, not a clean dependency install, production build, live MongoDB/API, authenticated browser E2E or deployment acceptance.

Additional integrity checks:
- Original Round23 source manifest: 234 entries checked; 0 missing. Two hash differences are the intentional `.env.example` and `package.json` changes recorded by the Round23 patch manifest; they are not silent source corruption.
- Node syntax checks: 71 JavaScript/MJS files checked; 0 syntax failures.

## Security boundary

Round23's documented defaults remain `ERASURE_EXECUTION_ENABLED=false` and `ERASURE_POLICY_APPROVED=false`; erasure stays preview-only. Do not enable destructive erasure until legal/policy approval, processor and backup propagation, retention and independent executor review are complete.

## Round68 gap

PR #99 is explicitly an evidence/intake PR; it records a 322-file Round68 candidate and 306 offline tests, but says the candidate archive is not imported. The exact Round68 payload is not contained in the recovered 85-archive handoff inspected here. It remains required before claiming complete Round68 reconciliation.

## Next gates

1. Recover the exact Round68 322-file payload and its manifest/checksum; reconcile it with Round23 and Iteration16.
2. Review all 66 Iteration16 divergent paths and 49 unique paths, prioritizing auth, authorization, tenant scope, privacy/erasure, moderation, demo data, dependencies and route registration.
3. Create the application integration branch from the selected baseline only after provenance decisions are recorded; import full frontend/backend and preserve alternates/evidence.
4. Restore authentic reproducible dependency installation and fix `vite/client`; then run clean frontend/backend builds.
5. Run disposable MongoDB/API, tenant-negative tests, authenticated browser E2E, accessibility, MAC/MAD lifecycle, deployment adapters, monitoring, backup/restore and rollback.
6. Keep production **NO-GO** until every release gate passes.

This report records recovery and verification evidence; it does not claim that application source has been integrated into the canonical repository or that production is operational.