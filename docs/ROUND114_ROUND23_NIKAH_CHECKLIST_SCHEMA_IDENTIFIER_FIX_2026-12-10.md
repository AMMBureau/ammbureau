# Round114 — Round23 Nikah Checklist Schema Identifier Fix

**Date:** 10 December 2026  
**Candidate base:** Round23 archive SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`  
**Requirement:** AMMB-075 — Nikah readiness checklist  
**Disposition:** one-line fix verified in a separate extracted candidate copy; patch artifact preserved under `recovery/patches/round23/`. No application source was imported into canonical `main`.

## Defect found

The Round23 candidate's `server/models/NikahChecklist.ts` declared `ChecklistSchema` but called `NikahChecklistSchema.plugin(tenantIsolationPlugin)`. The referenced identifier was undefined. TypeScript reported:

`TS2552: Cannot find name 'NikahChecklistSchema'. Did you mean 'ChecklistSchema'?`

This would prevent a successful type-check and could prevent application startup/build.

## Minimal correction

```diff
- NikahChecklistSchema.plugin(tenantIsolationPlugin);
+ ChecklistSchema.plugin(tenantIsolationPlugin);
```

- Original file: 656 bytes; SHA-256 `61ab262aab5b946ce6348d70a56fe6b8a511957f8e5e1d317404acd07bff9d58`
- Corrected file: 656 bytes; SHA-256 `8edb4a0d5fab6c15f792a8b17ca0437aa9d47d55a0d95f880146e8b191af5b34`
- Patch artifact SHA-256: `e0b2beb7dab7310881bc11c6c67edee165f6cfba2ac99cc42d62ae1e5f780b99`

The exact unified diff is preserved at `recovery/patches/round23/nikah-checklist-schema-identifier.patch`.

## Verification on the corrected isolated candidate

| Check | Result |
|---|---|
| Full offline contract suite | **246 passed, 0 failed, 0 skipped** |
| JS/MJS/CJS syntax checks | **71 passed, 0 failed** |
| TypeScript undefined-symbol scan (TS2304/TS2552/TS2588/TS2448/TS2454) | **0 remaining diagnostics** |
| Full build | Still blocked by TS2688: missing `vite/client` type definitions |
| Runtime preflight | Still 0/15; 15 blocked |

The undefined-symbol scan used TypeScript with `--noResolve` to isolate identifier diagnostics. It is not a full type-check; module/type dependencies remain unavailable.

## Acceptance boundary

This is a verified source-level correction for the exact Round23 candidate. It does not establish a successful production build, live MongoDB startup, tenant-boundary runtime, browser E2E or production acceptance. Apply only to the exact Round23 candidate hash above; do not use it as evidence that later candidate branches have been reconciled. Production remains **NO-GO**.
