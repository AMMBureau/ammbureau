# Round188 — regional chapter workspace operationalisation

Date: 13 December 2026

## Change

The Regional Chapters workspace previously rendered only the chapter directory and told administrators to create chapters through a protected API. The candidate frontend now exposes a create-chapter form directly in that workspace for `admin` and `master_admin` roles. It reuses the existing `createChapter` handler and API contract, validates required name/country/region fields in the browser, normalizes language lists and currency casing, refreshes the directory after creation, and surfaces API errors through the existing notice area.

The backend remains authoritative: `/api/admin/chapters` requires authentication, step-up authentication, `chapters.manage` permission, an allowed admin role, database availability, and schema validation. The UI does not bypass these controls. Feature entitlement and tenant scope remain enforced by the server middleware.

## Verification

- Focused frontend chapter workspace tests: **2 passed, 0 failed**.
- Declared `npm run test:offline`: **254 passed, 0 failed, 0 skipped**.
- `npm run build`: blocked before compilation by missing `vite/client` type definitions (`TS2688`).
- Browser E2E and live API/database verification: not run.

## Changed-file SHA-256

- `src/App.tsx`: `03a9df3a3efb9b64edabff6a7c971ec3362222cf8ba515f5f3ed7f2e4a359ea0`
- `package.json`: `ea7199d9a72b384f0991aa248a6babd13d4eb60398736431c2f722099446e99a`
- `scripts/frontend-chapter-workspace-tests.mjs`: `76acb671f5062dfa40711e9554502e6f8d26fb4567f6a5956f6b8d261a61255a`
- Offline test log: `0434df30ef4617ffd9f188b4082f3185257a8d6ba631797a33eb4e8efe93eedb`
- Patch ZIP: `780a0938d1d38ef8e2234b1c9751c901b55db535f818ddc9468cdb8c42d99620`

## Integration boundary

This is a Round23-derived isolated recovery candidate patch. It is not integrated into canonical `main`; missing intermediate source lineage remains unresolved. This change does not complete the full frontend or establish production readiness. Production remains **NO-GO**.
