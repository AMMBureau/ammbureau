# Round185 — Round184 candidate archive verification

**Date:** 2026-12-19  
**Candidate archive:** `AMMB_round20_security_reconciliation_candidate_2026-12-19-round184.zip`

## Artifact identity

- SHA-256: `f40a9561a2ca30f7f57cc82a894db60a6f168fa30a819beb21286a561f91c8b3`
- Archive integrity: `unzip -t` passed.
- Entries: 261 files.
- Uncompressed size: 2,329,546 bytes.
- The archive was freshly extracted into a clean directory and tested.

The repository contains the matching checksum at `recovery/artifacts/AMMB_round20_security_reconciliation_candidate_2026-12-19-round184.zip.sha256`. The ZIP binary itself remains a local artifact; the repository stores the exact patch, patch manifest, verification report and checksum, not the binary.

## Verification

- Focused tenant tests: 12 passed, 0 failed.
- Full `npm run test:offline`: **264 passed, 0 failed, 0 skipped**, exit code 0.
- Fresh extraction rerun: same 264/264 result.
- `npm run build`: exit code 2, blocked by `TS2688: Cannot find type definition file for 'vite/client'`.
- No dependency installation, package lockfile, fake type shim or live build success is claimed.

## Round184 code change

The candidate now rejects nested/dotted ownership fields in `$setOnInsert`. Direct root ownership keys are accepted only for server middleware stamping. The middleware always stamps the authenticated `tenantId`, stamps demo metadata only for demo scope, and removes caller-supplied demo metadata for ordinary tenant scope.

Exact source diff is committed at `recovery/patches/ROUND184_SET_ON_INSERT_TENANT_METADATA_HARDENING.patch`; file hashes and test evidence are recorded in `docs/ROUND184_PATCH_MANIFEST.json`.

## Integration boundary

This is an isolated Round20-derived recovery candidate and patch evidence. The code is not yet integrated into canonical application source. The complete Round20/Iteration16 semantic reconciliation, full frontend/backend integration, reproducible dependency-backed build, live API/database, authenticated browser E2E and MAC runtime remain outstanding.

**Production remains NO-GO.**
