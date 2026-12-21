# Round 388 — Round20 / Round23 / Iteration16 source-lineage reconciliation

**Date:** 21 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Disposition:** Source candidates verified and compared; no wholesale source import authorized by this report.  
**Production:** NO-GO.

## 1. Archive retrieval and integrity verification

The following original Library artifacts were materialized into an isolated review directory and verified in this execution:

| Candidate | Retrieved artifact | SHA-256 of retrieved ZIP | ZIP integrity | Extracted files |
|---|---|---|---|---:|
| Round20 | `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip` | `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e` | `zipfile.testzip() = None` | 235 |
| Round23 | `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip` | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | `zipfile.testzip() = None` | 239 ZIP entries; 238 payload files after excluding patch manifest |
| Iteration16 | `AMMBureau_iteration16_recovery_2026-11-29.zip` | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | `zipfile.testzip() = None` | 176 ZIP entries; 163 files |

The Round20 candidate's embedded provenance identifies the original 27 November source archive hash as `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`. Do not confuse this original source archive hash with the hash of the recovered candidate ZIP listed above.

The Round23 patch manifest identifies Round20's original source archive as its parent and lists three changed/added code/config files. All three listed payload sizes and SHA-256 hashes were independently recomputed and matched:
- `.env.example`
- `package.json`
- `scripts/erasure-env-config-tests.mjs`

Round23 also packages two additional documentation files. The original Round20 `SOURCE_FILE_MANIFEST.json` remains separate from the Round23 patch manifest and was not silently rewritten.

## 2. Reproduced source-level test results

Executed with Node v22.16.0 and npm 10.9.2:

| Candidate | Command | Result |
|---|---|---:|
| Round20 | `npm run test:offline` | **244 passed, 0 failed** |
| Iteration16 | `npm run test:offline` | **126 passed, 0 failed** |

These are independently rerun offline contract/unit suites against their respective extracted candidate trees. They do not establish dependency installation, lockfile reproducibility, full TypeScript/Vite build, MongoDB/API integration, browser E2E, external-provider integration, or production readiness.

## 3. Exact normalized-path comparison

Comparison was performed using normalized relative paths and SHA-256 hashes of extracted file bytes.

| Measure | Result |
|---|---:|
| Round20 files | 235 |
| Iteration16 files | 163 |
| Shared normalized paths | 114 |
| Byte-identical shared paths | 48 |
| Divergent shared paths | 66 |
| Round20-only paths | 121 |
| Iteration16-only paths | 49 |

The arithmetic reconciles: 121 + 114 = 235; 49 + 114 = 163. This is a candidate-to-candidate comparison, not a claim that either archive is canonical application source on GitHub `main`.

## 4. Security-sensitive findings requiring deliberate reconciliation

### Session/MFA security

- Round20 `server/security.mjs` is 106 lines and includes the optional additional session claims parameter plus RFC 6238 TOTP generation/verification and authenticated encryption/decryption helpers for MFA secrets.
- Iteration16 `server/security.mjs` is 66 lines; it removes the additional session claims parameter and removes those TOTP/encryption helpers from this file.
- Do not overwrite the Round20 session/MFA behavior with Iteration16's shorter file without proving equivalent functionality and tests elsewhere in the exact Iteration16 tree.

### MongoDB credentials and evidence scanning

- Round20 `.env.example` documents a distinct least-privilege Mongo application user, legacy tenant backfill gate, tenant defaults, demo-data controls, evidence encryption key and evidence storage configuration.
- Round20 Compose initializes the separate Mongo application user, authenticates the database health check, keeps the API behind the reverse proxy, and includes ClamAV and a persistent private evidence volume.
- Iteration16's `.env.example` is materially shorter. Its Compose configuration removes the ClamAV service and private evidence volume, removes the distinct application DB user, and configures the API to connect using the Mongo root account.
- These are material security/operational regressions for AMMB's evidence and least-privilege requirements. Retain the stronger Round20 design unless a separately tested replacement is proven.

### Tenant isolation and demo-data provenance

- Iteration16 contains useful later changes to overwrite demo provenance on every insert and to inspect nested protected metadata paths in updates.
- Round20 contains a separate tenant query/update safety helper and its own recursive aggregation/update contract tests.
- These implementations are not byte-equivalent. Reconcile behavior and tests, not just file versions. Preserve the stronger property from each candidate only after dependency and route compatibility are checked.

### Application and dependency surface

| File | Round20 bytes | Iteration16 bytes |
|---|---:|---:|
| `package.json` | 5,602 | 3,777 |
| `server/index.ts` | 160,340 | 109,204 |
| `src/App.tsx` | 101,960 | 80,969 |
| `server/tenantContext.ts` | 5,734 | 6,691 |
| `server/security.mjs` | 7,354 | 4,008 |
| `.env.example` | 1,874 | 612 |
| `compose.yml` | 2,470 | 1,429 |

File size is a review signal only, not a quality score or module count. The application entrypoints, route declarations, package scripts/dependencies and UI behavior require semantic reconciliation and tests before integration.

## 5. Reconciliation decision

1. Keep the Round20 candidate as the broader primary review baseline; it contains more files and the reproduced 244-test suite.
2. Preserve Iteration16 as a distinct later candidate. Its 49 unique paths and 66 divergent shared files must not be discarded.
3. Treat Round23 as a narrowly scoped, hash-verified overlay on the Round20 lineage. Apply its three manifest-listed code/config changes only after rechecking their exact parent and preserving its two documentation additions.
4. Do not choose one archive wholesale. Resolve every divergent security, auth, tenant, privacy, moderation, demo-data, configuration and route file with an explicit decision, source hash, parent lineage and relevant tests.
5. Do not import either candidate directly into `main`. Use a dedicated integration branch, run the candidate's own offline suite, then establish clean dependency installation and full builds before any source promotion.

## 6. Remaining blockers

- The Round20 and Iteration16 candidates do not provide a reproducible dependency lockfile in the extracted archives.
- The offline test passes do not prove a successful install or production build.
- No live MongoDB replica-set migration, authenticated HTTP/API runtime, tenant-isolation E2E, browser accessibility run, external provider test, backup/restore drill or production deployment was performed in this reconciliation.
- Round23/Iteration16 later security changes beyond the retrieved archives still require lineage checks. Missing Round30, Round67–68 and Round129–131 payloads must not be reconstructed from report text.
- Canonical `main` remains a partial integration with a preview frontend and selected server foundations, not the full recovered application.

**Conclusion:** the recovered source candidates are now present and hash-verified in the review environment, and their offline suites have been reproduced. This materially advances the P0 recovery work, but it does not resolve the 66 divergent shared files or authorize full-source import. Production remains **NO-GO** and all 97 requirements remain **UNVERIFIED — NOT ACCEPTED**.
