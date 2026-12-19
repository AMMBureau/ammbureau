# Round228 — Historical source archive payload recovery and checksum verification

**Date:** 18 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Scope:** Recovery of the preserved 85-archive handoff and exact Round20/Round23/Iteration16 artifacts. This is an artifact-integrity checkpoint, not a source-integration or production-readiness claim.

## Correction to Round227

Round227 recorded that ZIP payloads were not found in the targeted Library searches. A subsequent recursive Library metadata listing located the complete handoff bundle and the separate Round20, Round23 and Iteration16 ZIPs. The earlier finding was therefore a search-scope limitation, not evidence that the payloads were absent. This report supersedes that availability conclusion while preserving Round227 as an audit of what was known at that time.

## Recovered artifact verification

| Artifact | Size (bytes) | SHA-256 | ZIP integrity |
|---|---:|---|---|
| `AMMB_autonomous_finished_deliverables_2026-12-02_COMPLETE.zip` | 88,704,592 | `86a89c83fd876396d5eadb708fc816469b84731081b740684976225f20d29171` | PASS |
| `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip` | 1,311,792 | `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e` | PASS |
| `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip` | 1,342,554 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | PASS |
| `AMMB_Round23_Verification_Evidence_2026-12-02.zip` | 16,054 | `b36f23b3b264c231b78b830772850e2eee25f42eb29bd05ab1c7486043b00a63` | PASS |
| `AMMBureau_iteration16_recovery_2026-11-29.zip` | 1,700,529 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | PASS |

The separately listed duplicate Round20 candidate copy was byte-identical (same size and SHA-256).

### Complete handoff verification

- The COMPLETE bundle contains 89 outer entries: 85 nested original project ZIPs, the handoff README/status documents, and the evidence manifest/checksum files.
- The outer ZIP passed `ZipFile.testzip()`.
- All 85 nested archive byte streams matched the handoff's embedded `archive_manifest.csv` SHA-256 and byte-size values: **85/85 exact matches**.
- All 85 nested ZIPs independently passed CRC/integrity validation: **85/85 PASS**.
- The embedded manifest's entry-count column sums to 10,931 file entries, matching the historical archive inventory report.
- The separate Round23 patch ZIP hash exactly matches the expected Round23 patch digest recorded in the recovery checksum evidence. The Round23 verification-evidence ZIP hash also matches its recorded expected digest.

## Source-candidate boundaries

- Round20 candidate ZIP: 235 entries; preserved as an isolated source candidate.
- Round23 patch ZIP: 250 entries; contains the Round23 candidate source/patch payload and must be applied only according to its declared parent and manifest.
- Iteration16 recovery ZIP: 176 entries; preserved as a separate security/concurrency lineage.
- The 85-archive handoff is an immutable historical evidence collection, not a merged working tree.
- The 143 conflicting normalized paths documented by the historical reconciliation report remain a semantic integration risk. No archive has been overlaid onto canonical `main` by this operation.

## Actions completed

1. Located and materialized the complete handoff and exact Round20, Round23 and Iteration16 archives from the persistent Library.
2. Recomputed SHA-256 digests for each recovered artifact.
3. Verified outer and nested ZIP CRC integrity.
4. Verified all 85 nested archive digests and sizes against the embedded handoff manifest.
5. Verified the Round23 patch and verification-evidence hashes against their recorded expected values.
6. Confirmed that duplicate Round20 copies are byte-identical.

## Remaining P0 actions

1. Compare Round20, Round23, Iteration16 and every available later security/concurrency patch by exact parent/child lineage and per-file hashes.
2. Reconcile all shared-file conflicts, especially application bootstrap, route authorization, tenant scope, consent/privacy, audit/outbox, erasure, demo-data lifecycle and MAC/MAD.
3. Preserve a path-level provenance decision for every selected source file in an isolated integration branch.
4. Re-run the exact candidate's offline tests, clean dependency install, production builds and disposable MongoDB/API security tests.
5. Integrate the complete frontend/backend only through reviewed, passing PRs; then run authenticated browser E2E and staging lifecycle acceptance.

## Release status

**Production remains NO-GO.** Archive recovery and integrity verification do not establish canonical source integration, successful dependency installation/build, live authentication, tenant isolation, privacy erasure, Telegram provisioning, autonomous-agent operation, deployment, backup/restore or production acceptance. No secrets or production credentials are included in this report.
