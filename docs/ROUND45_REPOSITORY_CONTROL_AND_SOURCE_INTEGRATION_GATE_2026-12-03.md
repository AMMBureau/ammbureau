# Round 45 — repository control and source-integration gate

**Date:** 3 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Branch audited:** `main`  
**Disposition:** Repository-state audit and governance correction; no application source imported; production **NO-GO**.

## Fresh GitHub observations

- Repository is public, active, and writable by the connected AMMBureau account; default branch is `main`.
- Latest observed `main` commit: `31c4940f5f7ea925aceacf2a5a1857688f4a79e4` (`docs: index Round44 recovery preflight`).
- The latest commit is unsigned (`verification.verified=false`).
- The tracked tree is documentation-only: root `.gitignore`, `README.md`, `RECOVERY_STATUS.md`, and `docs/` audit/recovery documents. No application package manifest, frontend, backend, migrations, or CI workflow is present.
- Repository size reported by GitHub: 359 KB. Only `main` was returned by the branch listing.
- Pull-request collection returned zero entries (all states); therefore there is no eligible ULMS pull request to merge.
- Actions run collection returned `total_count=0`; latest commit check-runs returned `total_count=0`.
- The branch-list API reports `main.protected=false`, so branch protection is **not enabled** on the default branch. The dedicated protection endpoint also returned HTTP 403 `Resource not accessible by integration`; the current integration cannot configure it.
- The GitHub Actions workflow collection endpoint was rejected by the connector; no workflow inventory is claimed.

## Corrected source-control and release boundary

The repository is now a durable home for recovery evidence, but it is not yet the canonical application repository. Do not represent the 302-test Round43 candidate suite as a test of `main`. Do not overlay the 85 archive snapshots or resolve the 143 divergent paths by date, filename, or archive order. No source import, production deploy, Atlas connection, migration, or live API operation was performed in this round.

The current documented candidate-only inventory remains **97 requirement rows**:
- 15 source-implemented (runtime unverified)
- 12 foundation
- 25 partial
- 40 planned
- 2 release gates
- 3 prototype/concept/metadata
- **0/97 production-certified**

These counts are unchanged because the canonical application source tree has not been imported and re-audited on `main`.

## Next execution sequence

1. Materialize and checksum-verify the latest full candidate archive and patch/evidence bundles from the project Library; retain original archives unchanged.
2. Reconcile all 143 divergent normalized paths with explicit per-file source provenance, security review and rationale; produce one canonical candidate tree.
3. Verify the exact candidate's complete manifest and offline tests after clean extraction.
4. Restore registry connectivity; resolve dependencies from the actual manifest, generate a lockfile with the package manager, then run clean install, typecheck, frontend/backend build and security checks. Never hand-write or fabricate a lockfile.
5. Import the canonical tree on a dedicated branch, not by blind replacement of `main`; add CI for offline tests, typecheck, build, security checks and artifacts.
6. Verify branch protection through an authorized GitHub administration connection; require review and passing checks before merging source integration.
7. Run disposable MongoDB/API, tenant/chapter negative tests, MFA/step-up, moderation/evidence, privacy erasure, MAC demo-data lifecycle, browser E2E, accessibility and operational restore tests.
8. Update module counts only after auditing the integrated canonical tree and its exact commit. Maintain production **NO-GO** until every release gate passes.

## Findings that remain open

| Finding | Severity | State |
|---|---|---|
| Canonical application source absent from `main` | Critical | Open |
| 143 divergent archive paths require provenance decisions | Critical | Open |
| Reproducible dependency install/lockfile/build unavailable | Critical | Open |
| No CI workflow or check runs | High | Open |
| Latest commit unsigned | Medium | Observed; signing policy not configured/verified |
| Default branch is unprotected (`protected=false`); protection endpoint is access-restricted | Critical | Open; administrator action required |
| MongoDB/API, security, E2E and operational gates unverified | Critical | Open |

## Verification limits

This report records only GitHub API observations available during this audit. A zero PR result does not prove there are no external branches in other repositories. A 403 on branch protection is an access limitation, not evidence of the setting. No code-level remediation can safely be committed until the authoritative candidate and its provenance are available in the working environment.

**Release decision: NO-GO.**
