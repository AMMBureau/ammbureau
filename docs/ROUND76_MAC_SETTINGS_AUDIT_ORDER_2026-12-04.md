# AMMB Round76 — MAC Settings Audit Ordering

Date: 2026-12-04 (verification session)  
Repository: `AMMBureau/ammbureau`  
Status: isolated incremental source candidate; not merged into `main`; production remains NO-GO.

## Finding

The Round74 MAC demo-data settings endpoint saved `demoDataEnabled` and `demoDataVisible` before attempting to write its audit record. If audit storage failed, the request could fail after the settings had changed, leaving no durable record of the mutation.

## Correction

- Persist `demo_data.settings_update_started` before changing tenant settings. If the audit write fails, the mutation does not begin.
- Save the tenant settings only after the intent record is durable.
- Persist `demo_data.settings_update_completed` after the save.
- If completion auditing fails, the durable start marker remains for reconciliation; the endpoint does not report success.
- Added a regression test that verifies the ordering of intent audit, mutation and completion audit.

## Verification

- Round76 patch applies cleanly to the verified Round75 candidate.
- `npm run test:offline`: **268 passed, 0 failed, 0 skipped** on a fresh clean extraction.
- MJS syntax: **74 files checked, 0 errors**.
- `git diff --check`: passed.

## Unchanged release blockers

- Build remains blocked by `TS2688: Cannot find type definition file for 'vite/client'`.
- Runtime preflight remains **0/15 passed; 15 blocked**: dependencies and lockfile absent, Docker/Podman/mongod/mongosh/ClamAV unavailable, npm registry DNS `ECONNREFUSED`.
- No live MongoDB/API/browser/E2E/storage/deployment/backup verification was performed.

## Patch artifact

`ROUND76_MAC_SETTINGS_AUDIT_ORDER.patch`  
SHA-256: `6661457576ab444ebc73f5af686ab3f34cbd7879257815452a09547cc40150dd`

Incremental to Round75. Apply the Round72, Round73, Round74, Round75 patches to the exact Round20 source archive in order, then apply Round76. Do not apply directly to `main` or a different source lineage.

## Delivery boundary

The source patch is an isolated candidate artifact. This PR is documentation-only. Application source remains absent from `main`; production remains NO-GO.
