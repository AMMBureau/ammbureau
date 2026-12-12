# Round27 — Frontend MAC navigation access correction

Date: 2026-12-11 (UTC evidence recorded in the recovery workspace)

## Finding and correction

The recovered Round23 application candidate exposed the **Master Admin Console** navigation item to `chapter_admin` and `event_organizer`, although the console's tenant-configuration and administrative controls are intended for tenant `admin` and `master_admin` roles. The server already rejects unauthorized operations; this correction aligns frontend navigation with that server-side authorization boundary and avoids presenting nonfunctional privileged controls.

Changed candidate source:
- `src/App.tsx`: MAC navigation roles narrowed to `['master_admin','admin']`.
- `scripts/frontend-navigation-access-tests.mjs`: added regression checks for MAC role visibility, separate platform-admin gating, and retained chapter-scoped MAD access.
- `package.json`: included the new regression suite in `test:offline`.

## Verification

- New navigation regression suite: **3 passed, 0 failed**.
- Full offline contract suite: **248 passed, 0 failed**.
- Member-discovery privacy suite: **7 passed, 0 failed**.
- Patch replayed cleanly against a fresh extraction of the Round23 recovery archive; the new tests passed on the replayed candidate.
- Patch SHA-256: `2387032ba51393974c664bd9eb7e6682fc8b6330110a5cf9cdad8225a9e6af13`.
- Patch artifact in the working recovery environment: `/mnt/data/AMMB_ROUND27_FRONTEND_MAC_NAV_ACCESS.patch`.

## Integration boundary

This is a **recovery-candidate source correction**, not an application-source merge. The canonical GitHub `main` branch still lacks the integrated application source tree. The evidence-only PR does not claim that the candidate code has been integrated into `main`, built, deployed, or runtime-verified. Preserve source provenance and complete the broader Round20/Iteration16 reconciliation before application-source integration. Production remains **NO-GO**.
