# AMMB Deliverables Register and Continuation Status

**Project:** Africa Muslim Marriage Bureau (AMMB)  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Branch checked:** `main`  
**Status date:** 2 December 2026

## 1. What is delivered

The reconciled handoff ZIP preserves 85 distinct original AMMB source archives and includes the handoff README, implementation status, archive manifest, checksum evidence, source archive reconciliation report, archive inventory, conflicting-path inventory, single-archive-path inventory and machine-readable reconciliation summary.

The original ZIP snapshots are retained intact. The reconciliation report is a conflict inventory, not a semantic merge or a declaration that one snapshot is canonical.

## 2. Integrity and conflict findings

- Original source archives: 85
- ZIP CRC/integrity failures: 0
- File entries across archives, including repeated paths: 10,931
- Distinct normalized paths: 376
- Paths with divergent SHA-256 contents: 143
- Paths appearing in only one archive: 55

Do not overlay the snapshots by filename or timestamp. Select a canonical runnable baseline, then reconcile file by file with source provenance and tests.

## 3. Documentation preservation rule

All documentation contained in the 85 original source ZIPs is preserved inside those original archives. This includes historical versions and competing snapshots of master project documentation, requirements, roadmap and implementation status, architecture, multi-tenancy, security, privacy, authorization/RBAC, moderation, evidence, demo data, notifications, entitlements, API references, deployment/runbooks, release gates, audit reports and test evidence.

The archive inventory and conflict inventory are required to locate and compare those documents. Do not silently discard an older document because a newer-looking copy exists. Resolve duplicates and contradictions against the selected canonical source and maintain provenance. Roadmap completion and module counts must be calculated from the integrated, tested source, not inferred from historical documents.

## 4. GitHub documentation status

The following records were committed to `main` and fetched again for verification:

- `README.md` — commit `21db7c137fb565175e88fcb90f2288687dc19c6f`
- `RECOVERY_STATUS.md` — commit `2d391552fd1ab5cfefa90ad3efe599602b7db360`
- `docs/SOURCE_ARCHIVE_RECONCILIATION_2026-12-02.md` — commit `33830dac042f36d87cb581525d15225cd035275f`
- `docs/INDEX.md` — commit `b455b660d7bf7d00cf5d189e0441cb519f1a9a8f`
- `docs/AUTONOMOUS_HANDOFF_STATUS_2026-12-02.md` — updated and verified in the preceding handoff.

Repository links:
- https://github.com/AMMBureau/ammbureau
- https://github.com/AMMBureau/ammbureau/blob/main/README.md
- https://github.com/AMMBureau/ammbureau/blob/main/RECOVERY_STATUS.md
- https://github.com/AMMBureau/ammbureau/blob/main/docs/INDEX.md
- https://github.com/AMMBureau/ammbureau/blob/main/docs/AUTONOMOUS_HANDOFF_STATUS_2026-12-02.md
- https://github.com/AMMBureau/ammbureau/blob/main/docs/SOURCE_ARCHIVE_RECONCILIATION_2026-12-02.md

**Important:** documentation commits are verified. The full integrated application source tree is not yet verified as committed to GitHub. The newer reconciled ZIP could not be copied into the persistent Library because its storage limit was reached; the earlier complete package and reconciliation evidence files are retained there. The reconciled ZIP remains available as a conversation download.

## 5. Implementation status

| Workstream | Status | Exit evidence |
|---|---|---|
| Preserve and inventory 85 source archives | Complete | All 85 nested ZIPs pass CRC validation |
| Detect source conflicts | Complete as inventory | 143 divergent normalized paths catalogued |
| Select canonical runnable baseline | Pending | Baseline decision with provenance |
| Reconcile divergent source files | Pending | Reviewed file-level merge decisions and tests |
| Reconcile all documentation | In progress | Canonical docs index, history/provenance and consistency checks |
| Full application source in GitHub | Not verified | Complete source tree committed and fetched from GitHub |
| Dependency lockfile and clean install | Blocked/unverified | Reproducible install in clean environment |
| Frontend/backend builds and typechecks | Unverified | Successful clean builds on exact candidate commit |
| MongoDB/API runtime | Unverified | Disposable DB, migrations, health and API tests |
| Tenant isolation | Partial | Live negative tests across DB, media, queues, exports, billing and telemetry |
| Security, CSRF, MFA and step-up | Partial | Live route-level authorization and security tests |
| Moderation/evidence | Partial | Live storage, malware quarantine, appeals and audit tests |
| Privacy/erasure | Incomplete | Erasure executor, retention and backup/processor propagation tests |
| MAC demo-data lifecycle | Partial | Enable, disable, hide and delete verified against disposable data |
| Notifications and entitlements | Partial | Provider delivery/retry and billing enforcement tests |
| Browser E2E/accessibility | Not verified | Browser suite and accessibility evidence |
| Deployment/operations | Not verified | TLS, monitoring, backup and restore drills |

A historical Round 20 archive-specific offline run reported 244 passed, 0 failed, 0 skipped. It is not an integrated-tree test or a live runtime pass.

**Production release gate: NO-GO.**

## 6. Required next execution sequence

1. Inspect the GitHub repository tree and all source archives; establish a canonical candidate baseline.
2. Preserve original archives and document lineage; resolve security, tenant, privacy, moderation, demo-data and dependency conflicts first.
3. Reconcile package manifests and lockfiles as one compatible dependency set.
4. Build the candidate separately; run the offline suite against the exact candidate.
5. Restore clean dependency installation, frontend/backend builds and disposable MongoDB/API runtime.
6. Run live security, tenant isolation, moderation, privacy, notification, entitlement and MAC demo-data lifecycle tests.
7. Reconcile the full documentation set, roadmap and module counts against actual tested source evidence.
8. Commit and fetch-verify the full application source and documentation on GitHub.
9. Recheck pull requests; merge only eligible, mergeable, passing and safe PRs.
10. Retain dated test reports, checksums, provenance and release-gate evidence.

## 7. Offline and autonomous-operation limitation

This handoff is an offline-capable archive and evidence package. It is not a running agent, a live local Git checkout, or a continuously synchronized mirror. No background process continues after the conversation turn ends. For a truly autonomous offline workflow, a local Git clone, durable runner, credentials stored securely outside the repository, and scheduled synchronization/backup must be provisioned and tested. Never place secrets in the handoff ZIP or GitHub.
