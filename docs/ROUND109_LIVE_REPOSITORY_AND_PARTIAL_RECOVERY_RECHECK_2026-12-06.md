# Round109 — Live Repository, Partial-Recovery Branch and Handoff-Bundle Recheck

**Date:** 6 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Scope:** Fresh GitHub state, Round29 partial-source preservation, nested handoff archive sweep, and release-gate recheck.

## Executive result

Round29's two recovered source files remain preserved on the isolated branch `recovery/round108-round29-partial-source-evidence` and draft PR #43. The PR's only successful check is the recovery-governance documentation validator; it is not an application build, runtime test, or proof that the branch copies independently match the source archive's SHA-256 values.

A second inspection of both complete handoff bundles found 85 nested ZIP archives in each. None of those nested archive byte streams matched the known missing Round24–Round30 patch hashes or the Round28 parent archive hash. This additional sweep did not recover the missing source chain.

## Fresh GitHub state

- `main` remains at `20f6440b485abeddf24972dee8de50361d578edb` at the start of this audit.
- Recursive `main` tree inspection confirms it is a recovery/governance repository: no root `package.json`, application `server/` tree, frontend `src/` tree, or dependency lockfile is present.
- The repository currently exposes 34 branches. Every branch returned `protected=false`, including `main`; this is a fresh branch-list observation, not a successful read of the dedicated branch-protection configuration endpoint.
- There are two open pull requests: #37 (draft, documentation/design-only audit-outbox candidate) and #43 (draft, partial Round29 evidence preservation). Neither is eligible for merge.
- PR #43 head is `0a00e773d3ff164947a423f4f8828e13f4da5f16`. Its recovery-governance Actions run #182 completed successfully: https://github.com/AMMBureau/ammbureau/actions/runs/47683821958.
- The currently tracked open release blockers remain issues #1, #3, #4, #6, #30 and #32.

## Round29 partial-source branch

PR #43: https://github.com/AMMBureau/ammbureau/pull/43

The branch preserves two files under `recovery/partial-source/round29/`, deliberately not at application paths:

| File | Git blob SHA | Boundary |
|---|---|---|
| `server/evidenceStorageAudit.mjs` | `e68c094923716e3f26486ed782fdfbc82fbf2fa2` | Read-only reconciliation helper; parent candidate dependency context is missing |
| `scripts/evidence-storage-reconciliation-tests.mjs` | `bdf96563b1859e4a1fbab504a025e7910ea431f5` | Imports missing parent file `server/evidenceStorage.mjs`; not independently runnable |

The Git blob SHAs above are Git object identifiers, not SHA-256 values. The original extracted archive files were previously SHA-256 checked against the Round29 manifest and passed `node --check`. This audit did not independently recompute SHA-256 over the branch copies. The Round29 manifest lists eight changed files; six remain unavailable. The Round28 parent archive is still missing. PR #43 therefore remains draft and must not be merged or used as application source.

## Nested handoff-bundle sweep

Both `AMMB_autonomous_finished_deliverables_2026-12-02_COMPLETE.zip` and its `_2.zip` duplicate were opened and inspected. Each contains 89 top-level entries, including 85 nested ZIP archives. Every nested ZIP byte stream was SHA-256 hashed and compared against the known expected hashes for:
- Round24 patch: `9e0c248e136e7910770461d0cc0ead72d92d7a45d8857c59af09342b46662d9f`
- Round25 patch: `15f6d892f10ae89fd2b2f303a65672b49c28b31402635dcef9b7726551af57da`
- Round26 patch: `bbd9c452d070c19320a32baf465e1f5b1dc0bf9956345e78907eca60a8f73ea6`
- Round27 patch: `96e0644839aab2714f1acbfa8ee6d80b7587b20c772aad62b2ce9e78fac05227`
- Round28 parent archive: `c60f3fa2132c971dc6dfbb8e8159fbaeba0ea243257e68c303fb0fd30e5a83f0`
- Round29 patch: `7852bf0ba4b9129a40d0a5bbbc09274ff7f83b8b94209ca4843f57237fb87586`
- Round30 patch: `a9df069e7f199c67efbda1f13078e8df3a3127967a57e426e95c9030b5d71210`

No exact archive-hash match was found in either bundle. This is an archive-byte match check; it does not claim that every arbitrary file nested inside every historical archive was semantically searched for embedded patch bytes.

## Required next actions

1. Recover the exact Round24–Round30 patch payloads and Round28 parent from their original source or a checksum-matching backup; do not reconstruct historical patches from summaries.
2. Re-hash the two files as stored in PR #43 against the Round29 manifest before treating the branch as byte-verified.
3. Keep PRs #37 and #43 draft until their stated review and source-provenance prerequisites are satisfied.
4. Have a repository administrator enable and verify required branch rules on `main` (issue #1).
5. Resolve the audit-integrity design and fail-closed cleanup requirements (issues #32 and #4) against the recovered application source, not documentation-only placeholders.
6. Restore trusted dependency installation, produce a reviewed lockfile, and run clean application builds (issue #6).
7. Only after source integration, run disposable MongoDB/API, cross-tenant, security, browser E2E, privacy and operational acceptance tests.

## Release disposition

- Canonical application source integrated into `main`: **No**.
- Recovered Round24–Round30 chain replayable: **No**.
- Main branch protected: **No (branch list reports protected=false)**.
- Application build/runtime verified: **No**.
- Production-certified requirements: **0/97**.
- Production: **NO-GO**.

A successful recovery-governance Actions run validates repository documentation invariants only. It does not waive any application, security, runtime or release gate.
