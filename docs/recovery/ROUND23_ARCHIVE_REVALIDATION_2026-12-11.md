# AMMB Round23 recovery archive revalidation — 2026-12-11

## Purpose

Record reproducible evidence for the recovered AMMB application candidate. This is a recovery evidence commit, not an application-source integration or production release.

## Recovered artifacts

Two preserved Library archives were extracted into isolated working directories:

- `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip`
  - SHA-256: `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e`
- `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip`
  - SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`

The Round23 archive contains a full candidate tree under `ammb-round21-next/`, including `src/App.tsx`, `server/index.ts`, `scripts/`, `tests/`, deployment configuration, and project documentation.

The preserved source manifest identifies the upstream source archive as `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip` with SHA-256 `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`. That nested upstream archive is referenced by the manifest but was not itself present as a separate file in the extracted candidate.

## Integrity verification

- Preserved source manifest entries: 234.
- Missing files: 0.
- Two manifest hash differences are exactly the Round23 overlay changes to `.env.example` and `package.json`; both are separately recorded in `ROUND23_PATCH_MANIFEST.json`.
- Round23 overlay entries: 3.
- Round23 overlay checksum mismatches: 0.
- No lockfile is present (`package-lock.json`, `npm-shrinkwrap.json`, `pnpm-lock.yaml`, or `yarn.lock`).

## Reproduced offline verification

Command:

```sh
npm run test:offline
```

Result: **246 tests passed, 0 failed, 0 skipped.**

This is offline contract-test evidence only. It does not establish a successful dependency installation, production build, live database integration, browser E2E, deployment, or production readiness.

## Current integration boundary

The canonical `main` branch was inspected separately. Its current application source directories remain absent; the recovered candidate is not yet present in the canonical branch. This report is deliberately committed to an isolated recovery branch so that evidence can be reviewed without overwriting `main`.

The inspected GitHub branch metadata reports `main` as unprotected. The connected GitHub integration does not expose a branch-protection write operation in this session. Protection must be configured by a repository administrator before source integration.

## Next required engineering gates

1. Reconcile Round20, Round23, Round43 and later candidate/patch histories; do not blindly overlay snapshots.
2. Review the full source diff and security-sensitive changes, including middleware, tenant isolation, erasure, evidence storage, MFA and MAC demo-data lifecycle.
3. Establish repository protection and a protected integration workflow.
4. Restore the authentic dependency lockfile from provenance; do not fabricate one.
5. Install dependencies and run frontend, backend and full build checks.
6. Run disposable MongoDB/API integration tests, browser E2E, security and tenant-boundary negative tests.
7. Merge only after review and all required CI gates pass; deploy only a verified release.

**Status:** source candidate recovered and locally verified; canonical application integration pending; production status remains NO-GO.
