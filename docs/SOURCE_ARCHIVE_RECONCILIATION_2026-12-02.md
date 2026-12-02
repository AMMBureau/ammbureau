# AMMB Source Archive Reconciliation — 2 December 2026

## Scope and method

The corrected handoff contains 85 distinct original project ZIP archives. This pass opened each nested archive, ran ZIP CRC validation, enumerated its files, normalized common archive-root prefixes for comparison, and computed SHA-256 hashes for file contents. No archive contents were overlaid or modified.

## Results

- Distinct source archives inspected: **85**
- File entries across all archives, including repeated paths: **10,931**
- Distinct normalized file paths: **376**
- Paths present in multiple archives: **321**
- Paths with more than one content hash: **143**
- Paths appearing in only one archive: **55**
- ZIP CRC failures: **0**

## Highest-conflict files

| Normalized path | Archives containing path | Distinct content versions |
|---|---:|---:|
| `docs/IMPLEMENTATION_STATUS.md` | 80 | 60 |
| `docs/INDEX.md` | 79 | 57 |
| `package.json` | 74 | 52 |
| `server/index.ts` | 73 | 50 |
| `docs/IMPLEMENTATION_BACKLOG.md` | 79 | 32 |
| `docs/AMMB_Project_Master_Documentation.docx` | 81 | 21 |
| `docs/IMPLEMENTATION_BACKLOG.docx` | 79 | 21 |
| `docs/SECURITY_AUDIT_FINDINGS.docx` | 79 | 20 |
| `docs/RELEASE_READINESS_GATE.md` | 21 | 20 |
| `docs/SOURCE_AUDIT_INVENTORY.json` | 20 | 20 |
| `README.md` | 77 | 19 |
| `docs/PROJECT_WIDE_AUDIT_2026-11-27.md` | 20 | 18 |
| `docs/MULTI_TENANCY_ARCHITECTURE.docx` | 79 | 18 |
| `docs/SECURITY_AND_PRIVACY.docx` | 69 | 18 |
| `docs/DEMO_DATA_AND_AUTONOMOUS_TESTING.docx` | 75 | 18 |

## Interpretation and safety decision

The archive collection is not a safe candidate for blind extraction over a single working tree. The 143 conflicting normalized paths demonstrate substantial snapshot drift. For example, `package.json`, `server/index.ts`, `docs/IMPLEMENTATION_STATUS.md`, and `docs/INDEX.md` each have many distinct historical versions. Selecting a winner requires lineage-aware review, dependency compatibility checks, security-sensitive code review, and targeted tests.

This report is an inventory and conflict map, not a claim that the application has been integrated. The source archives remain unchanged. A canonical source tree must be assembled deliberately, with a provenance record for each selected file and a test run against the resulting exact commit.

## Next implementation sequence

1. Identify the earliest complete runnable source baseline and verify its entry points and package scripts.
2. Compare subsequent snapshots against that baseline by file hash and commit/archive lineage.
3. Resolve security, tenancy, consent, privacy, moderation and MAC demo-data files before general UI changes.
4. Resolve package manifests and lockfiles as a compatible set; do not combine arbitrary package.json and lockfile versions.
5. Build a candidate tree in isolation, record each file origin, then run clean dependency installation and offline tests.
6. Start disposable MongoDB and API; execute live authorization, tenant-boundary, CSRF, privacy-erasure and demo-data lifecycle tests.
7. Commit only the validated canonical candidate and update module/roadmap status from that exact tree.

## Evidence limitations

Path normalization strips common archive wrapper directories to expose likely same-path comparisons. This is a useful collision detector, not proof that every similarly named path has identical semantics. A path with a single normalized occurrence may still be absent from the true canonical baseline. Historical test totals remain archive-specific and are not combined into one passing suite.
