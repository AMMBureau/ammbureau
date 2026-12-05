# AMMB Round78 — Candidate Artifact Lineage and Current Repository State

**Audit date:** 5 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Base commit:** `5987d541bfab0d159793c0de313fb845b2408026`  
**Scope:** live repository governance recheck and evidence-preservation audit for the Round72–Round76 incremental source candidate chain.  
**Disposition:** documentation and issue-evidence update only. No application source, database, credentials, archive or deployment was changed.

## 1. Current live GitHub state

| Item | Verified state |
|---|---|
| Default branch | `main` |
| Main commit at audit start | `5987d541bfab0d159793c0de313fb845b2408026` |
| Repository permission returned to connected account | administrator / maintain / push |
| Branch count | 24 |
| Branches reported protected | 0 of 24 |
| Open pull requests | 0 |
| Merged pull requests in retrieved collection | 24 |
| Open issues | 4 (#1, #3, #4, #6) |
| Latest Actions run | #92, `recovery-governance.yml`, success |
| Canonical application source in `main` | Not present |
| Production disposition | NO-GO |

The branches API reports `protected: false` for `main` and all 23 other listed branches. The connected integration's read request to the detailed branch-protection endpoint returns HTTP 403. No branch-protection mutation action is exposed through the connected GitHub integration. Issue #1 remains an administrator action and a P0 source-integration gate.

The successful Actions run validates recovery-documentation invariants only. It is not application dependency installation, typecheck, build, unit/integration test, MongoDB/API, browser E2E or deployment verification.

## 2. Canonical source-tree check

The complete recursive `main` Git tree contains 98 entries. Root-level content is limited to `.github/`, `.gitignore`, `README.md`, `RECOVERY_STATUS.md`, `docs/`, `recovery/` and `scripts/`.

The repository currently contains no root `package.json`, application `server/` tree, or frontend `src/` tree. The `recovery/patches/` directory contains only these three tracked patch files:

- `ROUND61_CSRF_SOURCE_PATCH.diff`
- `ROUND63_SESSION_CLAIM_HARDENING.diff`
- `ROUND67_TENANT_DEMO_METADATA_HARDENING.diff`

Therefore, the live GitHub repository still does not contain a buildable canonical application source tree.

## 3. Round72–Round76 artifact-preservation audit

The committed Round72–Round76 reports describe a candidate chain with the following published SHA-256 values:

| Candidate patch | Reported SHA-256 | Incremental base |
|---|---|---|
| Round72 selective security/tenant hardening | `221466bd095f5f5a105e28c8147894fdba3df76fd92f230a4fe078b55d1851bd` | exact Round20 archive |
| Round73 member discovery privacy | `bc61e4bcb9c59af2c46ccd90c295c690998efb723979a3b483a7fb02cb129fe4` | Round72 |
| Round74 MAC demo-data lifecycle | `18981420f27d019fd3cf52489f0bfa39cf6e78cacacb7ef019f2a8d850bcdf75` | Round73 |
| Round75 evidence cleanup fail-closed | `379a7b1ef9dc04ae0855ae15582d5a9481b3cc6d660c96e224ffaceb7c7ba7ee` | Round74 |
| Round76 MAC settings audit ordering | `6661457576ab444ebc73f5af686ab3f34cbd7879257815452a09547cc40150dd` | Round75 |

The reports describe successive offline results of 250, 258, 266, 267 and 268 passing tests respectively, with the syntax-check counts documented per round. These results remain candidate-snapshot evidence and are not additive.

**Important preservation finding:** during this audit, the exact Round72–Round76 patch bytes were not found in the current GitHub tree or the accessible Library file inventory. The repository stores their verification reports and published checksums, but the `recovery/patches/` tree does not store these five patch artifacts. The reports' hashes cannot be used to reconstruct the patch bytes. Consequently, this audit cannot independently re-hash, replay, or certify the complete Round72→76 chain.

This does not establish that the patches never existed or that the historical test results are false. It establishes that the exact artifacts required for independent replay are not currently available in the inspected repository/Library sources. Preserve the reports as historical evidence; do not claim an independently reproduced 268-test Round76 candidate until the exact patch files or a checksum-matching full candidate archive are recovered.

## 4. What is independently verified now

- Round20 candidate archive was previously materialized and its SHA-256 matched its recorded value.
- Round20 ZIP integrity passed.
- A fresh Round20 extraction independently passed `npm run test:offline`: **244 passed, 0 failed, 0 skipped**.
- Current GitHub root/tree and patch directory were read from `main`.
- Current branch, PR, issue and Actions collections were re-read after Round77 merge.
- PR #28 (Round77 documentation audit) is merged; its post-merge Actions run #92 succeeded.

The Round20 baseline reproduction is not a replay of Round72–Round76 and does not validate their changes.

## 5. Required next steps

1. Keep `main` protected as a P0 gate. A repository administrator must enable PR review, conversation resolution, required checks, force-push/deletion restrictions and any supported signing policy. The current connected integration cannot perform the protection write.
2. Recover the exact Round72, Round73, Round74, Round75 and Round76 patch bytes or the exact full candidate archive whose checksum is recorded. Verify every SHA-256 before applying anything.
3. If an exact artifact cannot be recovered, reconstruct a new candidate from Round20 plus available tracked diffs and reviewed source changes. Give it a new round number, new patch hash and fresh test evidence; never label it as the original Round72–76 chain.
4. Apply each incremental patch only to its documented parent, with `git apply --check`, clean-extraction tests, syntax checks, `git diff --check`, and a file-level change/provenance report after every step.
5. Compare the resulting candidate with Iteration16 and the 85-archive manifest. Preserve the 143 divergent-path inventory and resolve high-risk differences file by file.
6. Restore trusted npm registry access or a verified offline cache; perform a clean install and generate a lockfile only from the verified install. Then run frontend/backend typecheck and build.
7. Verify disposable MongoDB/API runtime, cross-tenant/chapter boundaries, CSRF/MFA/step-up, MAC enable/disable/hide/show/delete, evidence cleanup and audit-failure behavior, privacy erasure and backup propagation, browser E2E/accessibility, deployment and restore.
8. Reconcile roadmap and module counts against the selected canonical source tree and exact tested commit. Keep historical 97-row requirement inventory distinct from module count and runtime certification.

## 6. Release decision

**Production remains NO-GO.** No application source was integrated or deployed in this round. No production database was contacted, and no demo data was created or deleted. The exact Round72–Round76 patch bytes must be recovered or a newly named candidate must be reconstructed and reverified before source integration.
