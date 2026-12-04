# AMMB Round70 — live repository state reconciliation

**Date:** 4 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Branch:** `docs/round70-live-state-reconciliation`  
**Scope:** fresh GitHub branch, pull-request, canonical README, documentation-index and release-status audit.  
**Disposition:** documentation/governance update only. No application source, candidate archive, dependency, database, secret or deployment was changed.

## 1. Live source-control snapshot

The authenticated GitHub account has admin, maintain, push, pull and triage permissions for this repository.

- Default branch: `main`.
- Visibility: public; repository is not archived.
- Branches before this audit branch: **16**.
- Branches including this audit branch: **17**.
- Open pull requests at the start of this audit: **0**.
- PRs #14–#19 were confirmed merged. Their changes are documentation/recovery evidence; PR #17 records an isolated candidate patch artifact and does not integrate application source.
- This Round70 documentation branch is the only additional branch created by this audit. The resulting PR is intended to be documentation-only.

### Branch inventory

```text
docs/round57-current-status-reconciliation
docs/round58-demo-data-evidence-reconciliation
docs/round59-implementation-status-refresh
docs/round60-current-repository-status
docs/round64-repository-status-reconciliation
docs/round70-live-state-reconciliation
main
recovery/round47-iteration16-candidate-validation
recovery/round56-round20-reproduction
recovery/round61-source-lineage-and-csrf-review
recovery/round62-recheck-lineage-audit
recovery/round63-session-claim-hardening
recovery/round65-semantic-lineage-audit
recovery/round66-file-inventory-matrix
recovery/round67-tenant-demo-metadata-hardening
recovery/round68-route-inventory-freshness
recovery/round69-tenant-model-coverage
```

The Round64 report's 11-branch count is a historical snapshot, not the current count. The live inventory is now 17 including this audit branch.

## 2. Canonical application-source boundary

The current `main/README.md` and documentation index agree that `main` contains recovery, audit, reconciliation, product-governance and CI documentation. The canonical application source tree has **not** been selected and integrated into `main`.

The recovered source lineage must remain separated until reconciled:

- 85 original source archives are preserved in the recovery inventory.
- The wider archive-family comparison identified 143 normalized paths with divergent contents.
- The exact Round20-versus-Iteration16 pairwise comparison found 114 shared paths: 48 byte-identical and 66 divergent; 119 Round20-only project paths and 49 Iteration16-only project paths.
- The nine high-risk shared files compared in Round65 differ byte-for-byte. The candidates have material differences in tenant safety, session security/MFA, authorization, API behavior, UI, Compose and proxy policy.
- Round69's 254/254 offline tests are evidence for the isolated Round68-derived candidate only. They are not tests of an integrated application or of `main`.

No archive or candidate was overlaid or promoted in this round.

## 3. Requirement and module accounting

The recovered implementation inventory remains **97 requirement rows**; these are not 97 separately deployable applications.

| Classification | Count |
|---|---:|
| Source implemented, runtime unverified | 15 |
| Foundation | 12 |
| Partial | 25 |
| Planned | 40 |
| Release gate | 2 |
| Prototype / concept / metadata only | 3 |
| **Total** | **97** |

- Source-implemented classification: **15/97**.
- Not yet complete to acceptance: **82/97**.
- Production-certified: **0/97**.

These categories are preserved as previously documented. No requirement was reclassified in Round70 because no new integrated-source or runtime evidence was produced.

## 4. Outstanding blockers

1. **P0 — provenance and source integration:** select canonical lineage and reconcile the divergent paths; import the complete application source only after file-by-file semantic review and tests.
2. **P0 — dependencies/build:** restore reproducible registry access, generate and verify the real lockfile, install dependencies, and pass clean frontend/backend builds. Existing evidence reports missing `vite/client` and Node type definitions; do not fabricate a lockfile.
3. **P0 — database/API:** run the candidate in a disposable MongoDB environment and verify migrations, indexes, startup, tenant and chapter isolation, and route authorization with negative tests.
4. **P0 — MAC demo lifecycle:** prove runtime enable/disable and reversible hide/unhide controls, scoped to authorized MAC operations; see [issue #3](https://github.com/AMMBureau/ammbureau/issues/3).
5. **P0 — demo/evidence cleanup:** prove complete tenant/model/object inventory, evidence-object deletion, fail-closed durable receipts, retries and zero residual purgeable records; see [issue #4](https://github.com/AMMBureau/ammbureau/issues/4).
6. **P0 — governance:** protect `main` before canonical source integration; see [issue #1](https://github.com/AMMBureau/ammbureau/issues/1).
7. **P1 — operations and trust:** complete moderation runtime tests, privacy erasure and backup propagation, browser E2E, accessibility, TLS/secrets, monitoring, incident response and backup/restore drills.

The Atlas password previously exposed in conversation must be rotated before any use. Do not place credentials in GitHub, source archives, logs or chat. No Atlas connection or database modification is claimed in this round.

## 5. Demo data, MAC and MAD guardrails

- Demo data must remain synthetic, tenant-scoped and explicitly managed through authorized MAC controls.
- Required controls: enable/disable generation, hide/unhide visibility, and removal/cleanup with an auditable batch/tenant scope.
- MAD is the reporting/measurement surface; it must not silently gain MAC operational or secrets-management authority.
- Tenant Master Admin permissions must remain distinct from platform-wide MAC/Platform Admin privileges.
- Candidate-only controls and offline contract tests do not prove the live workflow.

## 6. Verification and limitations

Verified directly from GitHub in this audit:

- Repository identity, default branch, visibility and connected-account write permissions.
- Live branch inventory.
- Zero open pull requests at the start of the audit.
- PRs #14–#19 merged and their stated documentation/recovery-only scope.
- Current `main/README.md`, `docs/INDEX.md`, Round65 lineage comparison, Round66 file inventory and Round69 tenant model coverage report.

Not verified by this documentation audit:

- Application build or runtime.
- Dependency installation or lockfile.
- Live MongoDB/API, migrations or Mongoose middleware.
- Cross-tenant/chapter security, browser E2E or accessibility.
- Demo-data runtime, evidence object storage, privacy erasure or backup propagation.
- Production deployment, monitoring or restore drills.

No candidate test counts are combined. No application runtime or production readiness claim is made.

**Production status: NO-GO.** Round70 is a repository-state and documentation reconciliation, not a release approval.
