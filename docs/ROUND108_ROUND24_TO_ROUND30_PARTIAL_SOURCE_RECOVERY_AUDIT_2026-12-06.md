# Round108 — Round24–Round30 evidence payload and partial-source recovery audit

**Audit date:** 6 December 2026  
**Scope:** independently inspect the locally available Round24, Round25, Round26, Round27, Round29 and Round30 evidence archives, compare embedded patch manifests with archive contents, and verify any recovered source bytes.  
**Disposition:** Round29 contains two exact source files, but the sequential patch chain remains incomplete and cannot be safely replayed.

## 1. Archives and integrity

The following evidence ZIPs were opened and their SHA-256 values recomputed:

| Round | Evidence archive SHA-256 | ZIP entries | Source payload finding |
|---|---|---:|---|
| 24 | `bcbe4f6177300f150ee36cc5b7a880288050e39de9174f50ac73f7824e270f80` | 8 | Manifest/logs/docs only; no source patch |
| 25 | `0460042e5697f90ed2e98f6829eb5804100658fadc1972e9344c8b4c98a5480d` | 9 | Manifest/logs/docs only; no source patch |
| 26 | `6af55b268f992270bea3a6aaf4118e27b21d32fc31b05a2435d54de93d2a4e00` | 8 | Manifest/logs/docs only; no source patch |
| 27 | `2b2b5a3bb3ed51831b336abec8239b0f42ca75c2f4086f6f95ca62c898ef4aa7` | 8 | Manifest/logs/docs only; no source patch |
| 29 | `b9087a47c0a48527692128f49d23611fdb22c626b267f0215bcacd53b186719b` | 7 | Two exact changed source files under `source-evidence/`; six other manifest entries absent |
| 30 | `d5844852c1a5e93719428c5c50766e151b63122fa459ce6f3a9f54fb7c328a28` | 7 | Manifest/logs/docs only; no source patch |

The Round28 evidence/patch archive was not found in the active recovery files. The full Round28 candidate archive is also not present.

## 2. Manifest chain

| Round | Declared base | Declared base SHA-256 | Expected patch SHA-256 |
|---|---|---|---|
| 24 | Round23 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beaf86149eaf3282ef471` | `9e0c248e136e7910770461d0cc0ead72d92d7a45d8857c59af09342b46662d9f` |
| 25 | Round24 | `9e0c248e136e7910770461d0cc0ead72d92d7a45d8857c59af09342b46662d9f` | `15f6d892f10ae89fd2b2f303a65672b49c28b31402635dcef9b7726551af57da` |
| 26 | Round25 | `15f6d892f10ae89fd2b2f303a65672b49c28b31402635dcef9b7726551af57da` | `bbd9c452d070c19320a32baf465e1f5b1dc0bf9956345e78907eca60a8f73ea6` |
| 27 | Round26 | `bbd9c452d070c19320a32baf465e1f5b1dc0bf9956345e78907eca60a8f73ea6` | `96e0644839aab2714f1acbfa8ee6d80b7587b20c772aad62b2ce9e78fac05227` |
| 29 | Round28 | `c60f3fa2132c971dc6dfbb8e8159fbaeba0ea243257e68c303fb0fd30e5a83f0` | `7852bf0ba4b9129a40d0a5bbbc09274ff7f83b8b94209ca4843f57237fb87586` |
| 30 | Round29 | `7852bf0ba4b9129a40d0a5bbbc09274ff7f83b8b94209ca4843f57237fb87586` | `a9df069e7f199c67efbda1f13078e8df3a3127967a57e426e95c9030b5d71210` |

Round28 is the first missing parent after Round27. Round29's manifest correctly expects the Round28 archive hash, and Round30 expects the Round29 patch hash. The separately recovered Round31–Round38 chain starts from Round30's expected hash, but that does not supply the missing Round24–Round30 payloads.

## 3. Round29 partial source recovery

The Round29 evidence ZIP contains:
- `source-evidence/server/evidenceStorageAudit.mjs`
- `source-evidence/scripts/evidence-storage-reconciliation-tests.mjs`
- `source-evidence/ROUND29_PATCH_MANIFEST.json`
- a remediation report

Both source files were extracted into an isolated recovery directory and independently checked against the Round29 manifest:

| File | Bytes | SHA-256 manifest match | Node syntax |
|---|---:|---|---|
| `server/evidenceStorageAudit.mjs` | 2,100 | PASS | PASS |
| `scripts/evidence-storage-reconciliation-tests.mjs` | 3,416 | PASS | PASS |

The manifest declares eight changed files total. The other six entries are documentation files and are not included as a complete candidate patch in this evidence package. Exact recovery of two files does not reconstruct the full Round29 patch, establish its parent tree, or make it safe to apply on Round23.

## 4. Candidate test evidence is not cumulative

Historical logs in these packages report snapshot-specific offline suite results (Round24: 256; Round25: 257; Round26: 261; Round27: 263; Round29: 265; Round30: 267). These counts are not additive and cannot be treated as independently replayed results for the current workspace. The evidence packages continue to record runtime preflight 0/15 and a blocked build due to missing `vite/client` type definitions. Empty syntax log files are not proof of a successful syntax check.

## 5. Safe recovery decision

- Preserve the two verified Round29 source files as **partial evidence only**; do not overlay them into Round23 or `main`.
- Do not synthesize missing source files from reports, manifest hashes, or test output.
- Do not apply Round31–Round38 directly to Round23. Their parent chain assumes Round30.
- Recover exact, checksum-matching Round24, Round25, Round26, Round27, Round28, Round29 and Round30 patch archives (and verify each parent SHA) before sequential replay.
- After replay, independently verify every changed-file hash, full offline tests, syntax, dependency installation, build, runtime, tenant isolation, MAC demo-data lifecycle, evidence cleanup, and audit durability.

## 6. Repository and release status

This audit did not import application source or alter runtime code. Canonical `main` remains recovery/governance documentation, branch protection remains disabled, and PR #37 remains a draft documentation/design PR rather than an eligible application-source merge. Production remains **NO-GO**.
