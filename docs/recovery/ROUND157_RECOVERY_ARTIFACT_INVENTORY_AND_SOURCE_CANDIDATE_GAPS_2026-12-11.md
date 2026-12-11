# Round157 — recovery artifact inventory expansion and source-candidate gap audit

**Date:** 11 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Disposition:** inventory-only; no patch replay or application source integration.

## Important correction to the Round156 recovery picture

The missing early patch archives are not wholly undocumented. Their checksum sidecars and supporting reports survive in the Library. These sidecars establish expected byte hashes, but they do not contain the archive payloads and cannot reconstruct them.

| Artifact | Expected SHA-256 | Current recovered state |
|---|---|---|
| Round24 patch | `9e0c248e136e7910770461d0cc0ead72d92d7a45d8857c59af09342b46662d9f` | Checksum sidecar + evidence; patch ZIP absent |
| Round25 patch | `15f6d892f10ae89fd2b2f303a65672b49c28b31402635dcef9b7726551af57da` | Checksum sidecar + evidence; patch ZIP absent |
| Round26 patch | `bbd9c452d070c19320a32baf465e1f5b1dc0bf9956345e78907eca60a8f73ea6` | Checksum sidecar + report/evidence; patch ZIP absent |
| Round27 patch | `96e0644839aab2714f1acbfa8ee6d80b7587b20c772aad62b2ce9e78fac05227` | Checksum sidecar + report/evidence; patch ZIP absent |
| Round28 patch | `c60f3fa2132c971dc6dfbb8e8159fbaeba0ea243257e68c303fb0fd30e5a83f0` | Parent hash is cited by Round29 provenance; patch ZIP not recovered |
| Round29 patch | `7852bf0ba4b9129a40d0a5bbbc09274ff7f83b8b94209ca4843f57237fb87586` | Checksum sidecar + evidence; original patch ZIP absent; PR #43 preserves only 2 of 8 declared files |
| Round30 patch | `a9df069e7f199c67efbda1f13078e8df3a3127967a57e426e95c9030b5d71210` | Checksum sidecar + Round30 report + evidence reference; original patch ZIP absent |

The Round30 report itself is present and describes symlink-root validation, adapter storage-key validation, restoration of hidden `.env.example`, and a 267-test offline suite. Its checksum sidecar supplies the exact expected patch hash required by Round31. Neither report nor checksum substitutes for the missing archive bytes.

## Round31–Round38 archive verification

The eight patch ZIPs are present in the active working container and their ZIP CRC checks pass.

- Round31 declares Round30 base hash `a9df069e...`; its manifest lists seven paths but has no per-file hashes.
- Round32 declares Round31 archive hash `cc3cb733...`; its seven changed-file payloads match the embedded size/SHA-256 manifest.
- Round33 declares Round32 archive hash `3123e39d...`; its manifest lists seven paths without per-file hashes.
- Round34 declares a Round33 candidate parent but no parent archive hash; its five payload files match the embedded size/SHA-256 manifest.
- Round35 declares Round34 as parent without a parent hash; its five payload files match the embedded size/SHA-256 manifest.
- Round36–Round38 are small delta ZIPs with no embedded patch manifests. Their reports describe sequential derivation, but the parent relationship is not cryptographically encoded in those ZIPs.

This supports preservation and isolated integrity checks only. It does not validate a cumulative tree because Round30 and the intervening parent chain are absent.

## Later full-source candidate archives are also missing

Checksum sidecars refer to full-source ZIPs for later rounds, but the actual full-source archives were not found in the recovered Library inventory or the active materialized files:

| Full source candidate | Expected SHA-256 | Payload availability |
|---|---|---|
| Round39 | `5e49b4ca6410c8ea6c46b1cb2091d981fa03ac51f2e33fb3f3a8b8bcc184d494` | Not recovered |
| Round40 | `09f7dc882fa5e5f78124686be4e267c0d3aa035edcb3019fac5b7645ee25f38e` | Not recovered |
| Round41 | `ef339f727369d6e7ca7531f46a7733995237157c569079a4434e23e05a5ad8ff` | Not recovered |
| Round42 | `40e85ff5b0100697da3ccb45633d0eb5dee8e42c6007d4502f8c52d6fb6c19a9` | Not recovered |

Round42's manifest is present and describes a candidate based on the Round41 isolated full source candidate, with 300 offline tests passed, 0 failed and 15/15 runtime preflight checks blocked; build blocked by missing `vite/client` types. These are declared verification results, not a substitute for the missing Round41/42 full-source bytes or independent replay.

## GitHub state rechecked

- Open PRs #37, #43, #59 and #60 remain drafts and are not merge-ready.
- PR #43 explicitly preserves only two of eight Round29 files and remains incomplete.
- PR #59 and #60 preserve later audit evidence only; they do not integrate complete application source.
- Branch `main` remains unprotected; the latest observed protection state has protection disabled.
- No eligible PR was merged in this check.

## Required recovery sequence

1. Restore the original Round24–Round30 patch ZIPs and exact parent archives, starting with the expected Round30 SHA-256 above.
2. Restore the full Round39–Round42 candidate ZIPs, especially if they are intended as cumulative snapshots; verify their bytes against sidecars before use.
3. Obtain complete Round29 eight-file payload and exact Round28 parent. Do not promote the partial two-file PR as a complete patch.
4. Reconstruct the cumulative candidate in an isolated worktree with hash checks at each edge; run all recorded tests from clean extractions and compare resulting tree manifests.
5. Only then reconcile against Round20, Iteration16 and subsequent candidates. Keep security-sensitive differences and lineage decisions explicit.
6. Restore deterministic dependencies/lockfile and execute clean build, disposable MongoDB/API, tenant/chapter negative tests, browser E2E, moderation evidence/scanner, erasure/backup, and deployment/restore acceptance.
7. Protect `main` before any application-source integration. Continue to merge only complete, non-draft, verified PRs that pass required checks.

**Production remains NO-GO.** No recovered application source was merged into canonical `main`.