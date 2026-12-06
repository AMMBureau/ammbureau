# Round29 partial source evidence — NOT AN APPLICATION CANDIDATE

This directory preserves two exact source files recovered from the Round29 verification evidence ZIP. It is an immutable evidence snapshot, not a runnable or merge-ready application patch.

## Provenance
- Evidence archive: `AMMB_Round29_Verification_Evidence_2026-12-02.zip`
- Evidence archive SHA-256: `b9087a47c0a48527692128f49d23611fdb22c626b267f0215bcacd53b186719b`
- Declared parent archive: `AMMB_Round28_Recovery_Candidate_Patch_2026-12-02.zip`
- Required parent SHA-256: `c60f3fa2132c971dc6dfbb8e8159fbaeba0ea243257e68c303fb0fd30e5a83f0`
- Declared complete patch: 8 changed files
- Recovered here: 2 of 8 changed files

## Preserved files
- `server/evidenceStorageAudit.mjs` — 2,100 bytes; SHA-256 `b3fb272cc9006e3680119fba155825b19858bebfdfd653afbf7083d961de0aac`
- `scripts/evidence-storage-reconciliation-tests.mjs` — 3,416 bytes; SHA-256 `624059f76de1b548374e076e954f7a939803c84de01b9d8a7a520804a5bc436e`

Both extracted archive files and the copies stored in this Git branch were independently SHA-256 re-hashed and match the manifest exactly:\n\n| File | Bytes | Verified SHA-256 |\n|---|---:|---|\n| `server/evidenceStorageAudit.mjs` | 2,100 | `b3fb272cc9006e3680119fba155825b19858bebfdfd653afbf7083d961de0aac` |\n| `scripts/evidence-storage-reconciliation-tests.mjs` | 3,416 | `624059f76de1b548374e076e954f7a939803c84de01b9d8a7a520804a5bc436e` |\n\nBoth files pass `node --check`. The branch copies were fetched from GitHub and hashed from their UTF-8 bytes; both hashes match the Round29 manifest exactly.

## Important limitations
- The other six manifest-listed changed files are not included.
- The Round28 parent archive is missing.
- The test imports `server/evidenceStorage.mjs`, which is a parent/base dependency and is not included in this two-file evidence fragment.
- These files are stored under `recovery/partial-source/round29` rather than their original executable paths to prevent accidental use as canonical application code.
- Do not cherry-pick, copy into application paths, or merge as a remediation until the exact Round28 parent and complete Round29 patch are recovered and replayed in sequence.
