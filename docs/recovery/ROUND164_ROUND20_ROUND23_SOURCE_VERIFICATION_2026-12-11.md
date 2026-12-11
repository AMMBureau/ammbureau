# Round164 — recovered Round20/23 source verification and runtime recheck

**Date:** 11 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Branch:** `recovery/round164-round23-candidate-verification`  
**Disposition:** provenance and offline verification only; application source is not integrated into canonical `main`.

## 1. Source artifacts recovered

The exact original Round20 archive was recovered from the preserved 85-archive handoff bundle:

- Archive: `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip`
- SHA-256: `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`
- ZIP integrity: passed; 244 entries.

The Round23 candidate was recovered from the AMMB Library:

- Archive: `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip`
- SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`
- Size: 1,342,554 bytes; ZIP integrity passed.
- Extracted candidate: 239 files.

Round23's embedded source manifest declares the exact Round20 archive hash above. All 233 original source files represented in the Round23 manifest matched the exact Round20 archive bytes. The one additional `RECOVERY_CANDIDATE_NOTICE.md` is a candidate packaging notice and is not present in the original Round20 archive. The two expected base-manifest differences in Round23 (`.env.example` and `package.json`) are accounted for by the separate Round23 patch manifest; all three Round23 patch entries match their declared SHA-256 values.

This verifies the Round20-to-Round23 parent and patch evidence. It does not resolve the missing Round24–Round30 patch payloads or certify later source lineage.

## 2. Fresh candidate validation

Executed from a clean extraction of the Round23 candidate using Node v22.16.0 and npm 10.9.2:

- `npm run test:offline`: **246 passed, 0 failed, 0 skipped**.
- `node --check` over all `.mjs` files in `scripts`, `server` and `src`: **71 files passed**.
- ZIP CRC/integrity: passed.

These are candidate-specific offline contract/security tests. They are not live API, MongoDB, browser, deployment or production acceptance.

## 3. Runtime/build blockers reproduced

- `npm run runtime:preflight`: **0/15 passed; 15 blocked**.
- Project-local Vite, TypeScript, React, React DOM, Express, Mongoose, Vitest and tsx are absent.
- No dependency lockfile is present.
- Docker, Podman, mongod, mongosh and ClamAV tools are unavailable.
- npm registry DNS returned `ECONNREFUSED`.
- A fresh `npm install --package-lock-only --ignore-scripts --no-audit --no-fund` attempt timed out; no lockfile or dependency installation was produced.
- Production build, live API/MongoDB, browser E2E and deployment remain unverified.

No dependency versions or lockfile were fabricated.

## 4. Canonical repository and PR disposition

Canonical `main` still contains recovery/governance documentation rather than the application source tree. The Round23 source is preserved as an isolated candidate and is not imported by this documentation-only PR.

The open PRs #37, #43, #59 and #60 remain unsuitable for application-source integration: they are architecture/evidence-only or incomplete. Do not merge them as application code.

## 5. Required next engineering gates

1. Recover and hash-verify the missing Round24–Round30 patch archives and exact parent payloads.
2. Recover full Round39–Round42 source candidates if their payloads exist; their checksum sidecars alone are insufficient.
3. Reconstruct and independently test the sequential source lineage through Round38, or explicitly create a newly rebased candidate from the verified Round20/23 baseline with reviewed security diffs.
4. Restore trusted npm registry or offline cache access; generate and review a deterministic lockfile.
5. Complete clean frontend/backend builds, disposable MongoDB/API startup, tenant-negative tests, live security/privacy/moderation tests, browser E2E/accessibility, and backup/restore verification.
6. Import application source through a separately reviewed application-source PR only after the above source and runtime gates pass.

**Release decision: NO-GO.** This PR records newly reproduced recovery evidence only. It does not claim application-source integration, live runtime operation, or production certification.