# Round189 — accessible chapter workspace states

Date: 13 December 2026

## Changes
- Corrected the empty chapter-directory message: tenant administrators are directed to the integrated create form; other members receive a neutral directory-status message. The UI no longer tells administrators to use an API workflow that is now available directly in the frontend.
- Added an accessible status announcement (`role="status"`, `aria-live="polite"`) for frontend operation notices so success and error feedback is announced to assistive technology.

## Verification
- Focused chapter workspace tests: **4 passed, 0 failed**.
- Declared `npm run test:offline`: **256 passed, 0 failed, 0 skipped**.
- `npm run build`: blocked before compilation by missing `vite/client` type definitions (`TS2688`).
- Browser E2E, live API/database and assistive-technology runtime checks: not run.

## SHA-256
- `src/App.tsx`: `a2a9169aa460f43c0c6fe5c0a6f423f9a29098b30c11311fbca296b80afd91fe`
- `scripts/frontend-chapter-workspace-tests.mjs`: `f2baaf31572590b790b8cc08d0cb32bd1d11d2407b62d3c4ede299c04bdafc66`
- Offline test log: `d4c8f5f427371f17930123b039fa4a0bc302491684252d8944db1a75158aba5c`
- Patch ZIP: `882f1aafaa223fdcee2d09e2a20b397d2ab8c048971e15e0f42b4dabecab29e7`

## Integration boundary
Round23-derived isolated recovery candidate only; not integrated into canonical `main`. The Round24–Round30 source lineage gap remains unresolved. Production remains **NO-GO**.
