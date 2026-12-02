# AMMB Deliverables Package Verification — 2 December 2026

## Verified downloadable package

File: `AMMB_autonomous_finished_deliverables_2026-12-02_COMPLETE.zip`  
Size: 88,704,592 bytes (about 84.6 MiB)  
SHA-256: `86a89c83fd876396d5eadb708fc816469b84731081b740684976225f20d29171`

The package was independently inspected in the working runtime:
- 89 ZIP entries / files in the outer package.
- 85 original project ZIP archives.
- 2 Markdown handoff/status documents.
- 1 SHA-256 manifest.
- 1 CSV archive manifest.
- Outer ZIP CRC validation completed with no errors.
- The embedded archive manifest records each source archive's byte size, SHA-256, ZIP integrity result and entry count.

## Critical scope clarification

This file is a **preservation and recovery bundle**, not a finished, integrated application release. It does not contain an extracted, canonical application source tree. The 85 nested archives are historical source snapshots with divergent contents. The source reconciliation record reports 143 normalized paths with divergent content across the compared snapshots; these must be resolved with provenance before any source overlay or canonical import.

The archive package is preserved in the ChatGPT Library. It is not committed as a binary to GitHub. The GitHub repository currently contains recovery and audit documentation but, in the inspected tree, no application source directories, package manifests, or CI workflow files.

## Delivery state

| Deliverable | State |
|---|---|
| 85 source archives preserved | Complete |
| Archive checksums and manifest | Complete |
| ZIP integrity verification | Complete |
| Audit and recovery documentation | Preserved / indexed |
| Canonical integrated source tree | Not complete |
| GitHub application source import | Not complete |
| Reproducible install and builds | Blocked / unverified |
| Live database/API and browser verification | Pending |
| Production release | NO-GO |

## Preservation and execution limits

The Library copy is a persistent ChatGPT file-library copy. A downloadable ZIP is provided separately. Neither is a running Git mirror, continuously synchronized offline workstation, or background autonomous agent. Those require a configured local Git clone, scheduled synchronization, durable storage and CI/automation infrastructure.

## Next execution sequence

1. Reconcile archive lineage and the 143 conflicting normalized paths.
2. Select canonical file versions with source archive/hash provenance.
3. Assemble a candidate source tree without silently overwriting conflicts.
4. Restore dependency manifests and lockfile; run clean install and builds.
5. Import verified source to GitHub and configure CI/branch protections.
6. Run disposable MongoDB/API and browser tests, including tenancy, security, moderation, privacy erasure and MAC demo-data lifecycle.
7. Update module counts and roadmap only from verified source and test evidence.

Do not describe this preservation bundle as a complete finished application or production-ready release.
