# Africa Muslim Marriage Bureau (AMMB)

## Latest source-recovery update — Round108 (6 December 2026)

- Inspected the Round24, Round25, Round26, Round27, Round29 and Round30 evidence ZIPs and recomputed their archive SHA-256 values.
- Round29 evidence preserves two exact changed source files; both match the manifest's byte sizes and SHA-256 hashes and pass Node syntax checks. This is partial source recovery, not a complete candidate.
- Round24–27 evidence packages do not contain their source patch payloads. Round29's six other manifest entries are not available as a complete patch, and Round28's parent archive is missing. Round30 evidence likewise contains no changed source files.
- The sequential Round24–Round30 chain remains incomplete. Do not apply Round29 fragments or Round31–Round38 patches to Round23.
- No application source was imported into `main`; branch protection remains disabled, PR #37 remains draft, and production remains **NO-GO**. See [Round108 audit](docs/ROUND108_ROUND24_TO_ROUND30_PARTIAL_SOURCE_RECOVERY_AUDIT_2026-12-06.md).

## Latest source-recovery update — Round107 (6 December 2026)

- Freshly replayed the isolated Round23 candidate: **246 offline tests passed**, **71 JavaScript/MJS/CJS files passed syntax checks**.
- The candidate build remains blocked by missing `vite/client`; runtime preflight remains **0/15**, with no dependency lockfile and no registry access.
- Audited live Git branches: the existing recovery/candidate branches are documentation-only; `main` reports **protected=false**.
- Inspected the 88.7 MB handoff bundle: it contains 85 historical archives but no Round41/42/43 full-source or patch ZIP payloads.
- Recovered and hashed Round31–Round38 incremental patch archives. Their parent chain is corroborated from Round31 onward, but Round31 requires a missing Round30 base ZIP; earlier gaps prevent safe reconstruction.
- A complete 344-entry Library inventory confirms the earliest missing source patch is Round24; Rounds24–30 patch payloads are absent. Round39–43 source/patch ZIP payloads are also absent despite checksum/manifest metadata.
- Round25/26/27/29/30 evidence archives do not contain the complete source patch payloads; Round30's ten changed files cannot be reconstructed from its evidence ZIP.
- Freshly verified the exact Round20 base SHA and Round23 candidate SHA. Of 233 base files, 231 are byte-identical and two replacements match the patch manifest; the added test file also matches its declared hash. Two supplemental documentation files are outside the patch manifest and are explicitly tracked as such.
- Round23 fresh verification: 246 offline tests passed; 71 JS/MJS/CJS syntax checks passed; archive safety and high-confidence secret scans found no issues. Runtime preflight remains 0/15 and build remains blocked by missing `vite/client`.
- Examined the Round24 evidence ZIP: it contains the exact parent-linked patch manifest (Round23 base hash matches), historical 256-test log and blocker logs, but none of the 17 changed source files. The Round24 patch archive itself remains missing.
- No application source was imported into `main`; production remains **NO-GO**. See [Round107 Round24 evidence and payload examination](docs/ROUND107_ROUND24_EVIDENCE_AND_SOURCE_PAYLOAD_EXAMINATION_2026-12-06.md).
