# Round26 patch-delta integrity manifest — 2026-12-11

**Status: ISOLATED CANDIDATE PATCH DELTA — NOT CANONICAL MAIN INTEGRATION.**

Base candidate archive SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149ef3282ef471`.
The Round23 source manifest identifies the parent archive as `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`.

Both remediation patches were dry-run against a fresh, untouched Round23 extraction before application. Exact post-patch byte sizes and SHA-256 values are recorded in [the machine-readable manifest](../recovery/evidence/AMMB_ROUND26_PATCH_DELTA_SHA256_2026-12-11.json), with original Round23 manifest values where a path existed.

## 90-file crosswalk integrity recheck

The existing Round23 crosswalk lists 97 unique requirement IDs, 97 rows with source references and 97 rows with test references, across 26 workstreams and seven roadmap phases. It has 90 deduplicated candidate file-hash entries. All 90 paths exist in the local Round23 candidate workspace.

The 90-file comparison against the original Round23 source manifest found **84 exact matches and six expected differences**. The six are explained by the later Round24/Round25 patches, not missing files:

- Round24: `server/models/Member.ts`, `server/index.ts`, `src/App.tsx`, `scripts/holistic-audit-safety-tests.mjs`.
- Round25: `server/security.mjs`, `scripts/security-tests.mjs`.

The machine-readable Round26 delta records 11 changed/added files across the two patches, including new privacy helper/type/test files and the updated `package.json`. No missing paths were found among the 90 crosswalk hash entries.

**Important limitation:** this is an integrity comparison of the isolated candidate workspace and its manifests. It does not prove every source mapping is semantically complete. The crosswalk still contains 46 explicit no-source/no-test/not-found style placeholders, and its source/test references are not all verified acceptance evidence. All 97 requirements remain UNVERIFIED — NOT ACCEPTED.

## Test evidence

- Combined offline suite: **248 passed, 0 failed**.
- Dedicated member-discovery privacy suite: **7 passed, 0 failed**.
- Round24 and Round25 patch dry-runs: clean against fresh Round23 baseline.
- TypeScript/Vite build: blocked by unavailable dependencies and `vite/client` types.
- Runtime preflight: 0/15 passed; 15 blocked.

This report and its JSON manifest record candidate patch provenance only. They do not promote files to canonical `main`, establish complete source integration, or certify runtime behavior.
