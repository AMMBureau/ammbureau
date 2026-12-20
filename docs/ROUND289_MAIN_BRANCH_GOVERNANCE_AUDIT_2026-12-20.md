# Round289 — canonical main branch governance audit

**Date:** 20 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Branch:** `main`  
**Observed head:** `d9b417bd8ff3dd186df93ac342986458a63bb3a6`  
**Disposition:** P0 governance gap; production remains **NO-GO**.

## 1. Live observation

The GitHub branch metadata endpoint for `main` returned:

- `protected: false`
- `protection.enabled: false`
- `required_status_checks.enforcement_level: off`
- `required_status_checks.contexts: []`
- `required_status_checks.checks: []`

This is stronger than the prior state in which the integration could only report that it could not read branch protection. The branch metadata now explicitly reports that protection is disabled. The protection-detail endpoint itself returned HTTP 403 (`Resource not accessible by integration`), so the integration could not inspect any additional settings. The available GitHub connector exposes no branch-protection or ruleset mutation action; no settings change is claimed.

## 2. Why this is a release blocker

Without enforced protection, GitHub does not require the intended review and status-check gates for updates to `main`. That is especially risky while the repository is recovering source lineage and preserving tenant isolation, privacy, audit, CSRF, moderation and erasure safeguards. A successful documentation-governance workflow is not an application build or runtime acceptance test and must not be used as the sole required check for product-source promotion.

## 3. Required administrator action

Configure GitHub repository settings for `main` (or an equivalent active ruleset) to:

1. Require pull requests before merging; require at least one independent approval where the collaboration model supports it.
2. Dismiss stale approvals when new commits are pushed; require review of the most recent push.
3. Require conversation resolution.
4. Require the relevant successful status checks, including the frontend build/navigation checks, tenant-query safety, recovery artifact integrity and recovery-documentation invariants. Add full integrated application build, server tests, security tests and browser E2E checks when they exist.
5. Require branches to be up to date before merging, or use an equivalent merge queue.
6. Block force pushes and branch deletion.
7. Apply the ruleset to administrators/bypass actors unless a narrowly scoped, documented emergency bypass is essential.
8. Verify the resulting rules by re-reading branch metadata and ruleset/protection settings after saving.

Do not mark this action complete until GitHub returns `protected: true` (or an equivalent active ruleset) and the expected required checks are actually enforced.

## 4. Current engineering boundary

This audit is a repository-governance correction only. It does not change application source, dependency manifests, runtime configuration or deployment. Round288 remains the latest source-tree comparison: the Round23-named frontend candidate is incomplete and stale relative to selected mainline security/privacy changes; it is not safe to merge wholesale. The canonical root application manifest, complete integrated frontend/backend bootstrap, reproducible dependency installation, production build, authenticated MongoDB/API/browser acceptance, autonomous-agent lifecycle and MAC/MAD deployment control plane remain unverified.

## 5. Verification

- Live branch metadata fetched for `main` and tied to the exact observed head above.
- Repository metadata confirms admin/push permission for the connected account, but the available connector does not expose a branch-protection/ruleset write operation.
- Protection-detail endpoint returned HTTP 403; no hidden settings were inferred.
- No application tests were run as part of this documentation-only audit.

**Decision:** treat unprotected `main` as a P0 governance blocker. Keep production **NO-GO** and do not promote incomplete recovery candidates.
