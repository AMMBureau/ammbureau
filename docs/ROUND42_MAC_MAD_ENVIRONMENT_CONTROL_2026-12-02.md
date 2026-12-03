# Round 42 — MAC/MAD governance, environment control plane and demo generation switch

**Date:** 2 December 2026  
**Disposition:** Isolated recovery-candidate source only; production **NO-GO**.

## Implementation

- Reaffirmed MAC as the operational control centre and MAD as the executive analytics/reporting surface.
- Added an allowlisted environment catalog covering every `.env.example` key.
- Added a platform-global `PlatformEnvironmentVariable` collection, AES-256-GCM encrypted storage, masked status inventory and write-only secret rotation UI.
- Added Platform Admin-only environment APIs. Writes and Vercel synchronization require MFA step-up; audit intent is recorded before mutation.
- Added automatic Vercel project environment synchronization for Production, Preview and Development, plus retry-all. Duplicate/overlapping target configurations fail closed.
- Catalogued bootstrap credentials as visible but non-editable from the vault; local Compose variables are never pushed to Vercel.
- Added safeguards for MongoDB URI/JWT rotation, blocked evidence-key rotation pending a versioned keyring, and blocked routine activation of erasure/backfill safety switches.
- Added tenant-level demo generation enable/disable, independent from show/hide and batch removal.

## Verification

- Full offline suite: **300 passed, 0 failed, 0 skipped**.
- Clean full-archive extraction retest: **300 passed, 0 failed, 0 skipped**.
- JavaScript syntax checks: passed.
- Runtime preflight: **0/15 passed; 15 blocked** (dependencies/lockfile absent, Docker/Podman/MongoDB/ClamAV unavailable, npm registry DNS `ECONNREFUSED`).
- Build: blocked by `TS2688: Cannot find type definition file for 'vite/client'`.

## Outstanding

No live Vercel API call, Atlas connection, database mutation, environment update or deployment was performed. Vercel synchronization is tested with mocked HTTP only. Bootstrap credentials, live Vercel permissions, Atlas validation, build, deployment refresh, API/browser tests and backup/restore remain outstanding.

## Requirement inventory

The 97-row inventory remains unchanged in size. Secret Management moves from Planned to Partial:

| Classification | Rows |
|---|---:|
| Source implemented, runtime unverified | 15 |
| Foundation | 12 |
| Partial | 25 |
| Planned | 40 |
| Release gates | 2 |
| Prototype/concept/metadata | 3 |
| **Total** | **97** |

**Production-certified: 0/97.** No application source is merged into canonical `main`.
