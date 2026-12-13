# Round185 — Master Admin Console role-boundary replay

**Date:** 13 December 2026  
**Scope:** isolated recovery candidate patch; canonical `main` unchanged.

## Parent source

The recovered Library archive `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip` was independently materialized and verified:

- Size: 1,342,554 bytes
- SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`
- ZIP integrity: all 250 entries passed.
- Candidate source inventory: 11 frontend `src/` files, 69 server files and 26 Mongoose model files.

## Frontend correction

The Round23 `src/App.tsx` exposed the global Master Admin Console navigation item to `master_admin`, `admin`, `chapter_admin` and `event_organizer`. The role allowlist was narrowed to `master_admin` and `admin`. Chapter Admin and Event Organizer continue to use their chapter/event workflows without the global MAC navigation entry.

Added `scripts/frontend-mac-role-boundary-tests.mjs` to assert the exact allowlist and existing navigation role-filter contract. Registered it in `test:offline` and added a focused test script.

## Verification

- Focused test: **1 passed, 0 failed**.
- Declared `npm run test:offline`: **247 passed, 0 failed, 0 skipped**.
- Build: blocked before project compilation by missing `vite/client` type definitions (`TS2688`).
- Runtime preflight: **0/15 passed, 15 blocked**. Project dependencies are absent; no lockfile or `node_modules` exists; npm registry DNS returned `ECONNREFUSED`; Docker/Podman/MongoDB/ClamAV are unavailable.
- No browser E2E, live API/MongoDB, production deployment or production acceptance is claimed.

## Changed-file hashes

- `src/App.tsx`: `94451645bc8cfb59c283637b9026547f243a164365c036ed934125f1e384cb9b`
- `package.json`: `a7f4e01ce25bd00698d36b41be6341c3debb29a6416fbc9a18f892116056d034`
- `scripts/frontend-mac-role-boundary-tests.mjs`: `5b80a1d1883880c6256cda5e5e05583b4cf98d273b9157fcb1037ea9fad34703`
- Patch ZIP: `6d1846ff2defade872193dcd908b1086f96e7154bd6e34e7010c84a6e946d2d5`

## Source-lineage limitation

The Library also contains Round31–Round38 patch ZIPs, but Round31 declares a Round30 parent archive SHA-256 `a9df069e7f199c67efbda1f13078e8df3a3127967a57e426e95c9030b5d71210`. The Round30 source patch archive and Round24–Round30 source patch payloads are not present in the available Library inventory; only verification evidence archives are available for those rounds. Later frontend increments through Round185 are recorded in GitHub comments but their source ZIP bytes are not accessible in the Library or checked repository artifacts.

Therefore this Round185 correction is an independently tested port against the recovered Round23 parent, not a claim that the historical Round185 archive was replayed. Do not merge or promote it as the completed application. Continue exact lineage recovery or perform a separately reviewed fresh reconstruction. **Production remains NO-GO.**
