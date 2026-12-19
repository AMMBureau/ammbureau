# Round227 — historical source payload recovery audit

**Date:** 18 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Canonical branch:** `main`  
**Main head at audit start:** `0d8ce3c384e023a7619d25ebc1ce870edb34916c`

## Purpose

Continue source recovery without inventing missing application files, fabricating lockfiles, or overwriting security changes. This checkpoint inspects the persistent evidence Library and reconciles it with the existing archive-inventory reports.

## Verified historical archive evidence

The Library contains `SOURCE_ARCHIVE_RECONCILIATION.md`, dated 2 December 2026. That report records that an earlier handoff contained 85 distinct original project ZIP archives. Its reported analysis opened each archive, performed ZIP CRC checks, enumerated contents, normalized common archive roots and hashed file contents.

Reported aggregate results:
- 85 distinct source ZIP archives inspected.
- 10,931 file entries, including repeated paths.
- 376 distinct normalized file paths.
- 321 paths present in multiple archives.
- 143 paths with more than one content hash.
- 55 paths present in only one archive.
- Zero ZIP CRC failures in that historical analysis.

This is strong evidence that a substantial source corpus existed and was inspected. It is not evidence that the ZIP payloads are currently available to this execution environment.

## Payload availability finding

A targeted Library search for the Round20 source candidate ZIP, Round23 recovery candidate ZIP, all-deliverables recovery bundle ZIP and Round68 candidate source payload returned checksum sidecars and associated Markdown/JSON reports, but did not return the corresponding original ZIP payload files.

Examples of present evidence:
- `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip.sha256` sidecars.
- `AMMB_Round23_Complete_Checksums_2026-12-02.sha256`.
- `AMMB_ALL_DELIVERABLES_RECOVERY_BUNDLE_2026-12-02.zip.sha256` sidecars.
- `AMMB_Round42_PATCH_MANIFEST.json`.
- `ROUND68_VERIFICATION_SUMMARY.md`.
- `SOURCE_ARCHIVE_RECONCILIATION.md`.

The exact archive payloads were not found in the targeted Library search. This is a bounded search result, not proof that no copy exists anywhere. Continue checking other Library folders, prior conversation attachments and any user-controlled storage locations. Do not treat a checksum sidecar as the archive itself.

## Why blind reconstruction is prohibited

The source reconciliation report records 143 conflicting normalized paths across historical snapshots. The Round20 inventory identifies a full application layout including `src/`, `server/`, `tests/`, `mongo-init/`, root package configuration, Vite, TypeScript, Docker and Compose configuration. Round42's manifest records candidate hashes for a large `server/index.ts`, `src/App.tsx`, package manifest and MAC/MAD modules, but the manifest itself does not contain those source file payloads.

The Round68 report is explicit that its patch was isolated candidate evidence, not canonical GitHub integration. Its offline test totals must not be presented as canonical-main runtime acceptance.

## Required recovery procedure

1. Locate and materialize the original ZIP payloads, including Round20, Round23, Round67/68, Round129–131, Round161–163 and the complete 85-archive handoff where available.
2. Verify each archive against its recorded SHA-256 sidecar before extraction.
3. Preserve originals read-only and produce a per-archive inventory.
4. Rebuild the conflict map using normalized path + SHA-256, with archive lineage and parent/base identifiers.
5. Reconcile Iteration16 and later security/concurrency changes semantically against the selected baseline. No timestamp-only winner selection.
6. Build an isolated candidate tree with a provenance manifest for every selected source path.
7. Generate a real dependency lockfile only after the chosen manifests and dependency graph are stable and registry resolution succeeds.
8. Run static, offline, dependency, build, disposable MongoDB/API, tenant-isolation, privacy, security, and browser acceptance checks against the exact candidate commit.
9. Publish a dedicated integration branch and PR; merge only after required checks and review pass.

## Current release boundary

The current canonical GitHub tree has a frontend preview workspace and partial server-side tenant/privacy primitives. It does not yet constitute the complete AMMB application. A full authenticated runtime, complete backend routes/services, full product workflows, MAC live provider provisioning, Telegram secure provisioning, autonomous-agent lifecycle, and production deployment have not been verified.

**Production remains NO-GO.** No source archive was overlaid, no historical candidate was silently promoted, and no secret or credential was added to the repository.

## Continuation owner actions

- Continue Library and prior-attachment search for exact archive payloads.
- If payloads are in user-controlled storage, request the exact files or a shared accessible copy; do not ask for secrets.
- Keep existing issues #1, #6, #47, #54, #90, #91, #103 and #110 as linked execution workstreams; this report adds evidence and does not replace those work items.
