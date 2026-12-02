# AMMB GitHub Repository Verification — 2 December 2026

**Repository:** https://github.com/AMMBureau/ammbureau  
**Branch:** `main`  
**Source tree inspected at commit:** `0557a59416930c40b47bb220873cf9357c900432` (the verification note and index were committed immediately afterward).

## Repository access and structure

- Repository exists, is public, and is not archived.
- Connected AMMBureau account has admin, maintain, push, pull and triage permissions.
- Default branch is `main`.
- Recursive Git tree contains 24 entries: 3 root files, the `docs/` directory and 20 documentation files.
- No application source directories or application package manifests are present in the GitHub tree.
- No `.github/workflows/` files were present in the inspected tree.
- GitHub Actions API returned zero workflow runs.
- Open pull-request search returned zero results.
- The `main` branch protection API reports protection disabled; required status checks are not configured.

## Consequences

1. Documentation recovery is committed, but the full application source is not imported or verified.
2. There is no active PR to merge in this inspection. Do not create a false merge-completion claim.
3. No CI evidence exists for the current repository state. Configure CI after canonical source and lockfile are restored.
4. The unprotected default branch is a governance risk. Add branch protection and required CI checks once a reliable workflow is available; do not invent passing checks.
5. Keep the production release gate at **NO-GO**.

## Required next actions

1. Reconcile the 85 preserved source archives and select a provenance-tracked canonical candidate.
2. Import the complete application source, package manifests and compatible lockfile.
3. Add CI workflows for install, lint, typecheck, frontend/backend build, offline tests and security checks.
4. Enable branch protection with required checks and review rules appropriate to the team's workflow.
5. Run disposable MongoDB/API, live tenant/security/privacy/moderation/demo-data tests and browser E2E.
6. Update the roadmap and module counts from the verified integrated source and test evidence.
7. Recheck PRs and merge only eligible, mergeable, passing ULMS pull requests.

## Verification boundary

This is a read-only repository inspection recorded on 2 December 2026. It does not claim that the application source has been reconstructed, that tests were run on GitHub, or that production deployment is ready.
