# Round187 — frontend route-state authorization guard

Date: 13 December 2026

## Finding and correction

Role-filtered navigation alone was not a sufficient frontend boundary: the central page transition helper accepted any `Page` value, and the page-data effect loaded data for the current page without rechecking whether that page was allowed for the authenticated account.

The recovered Round23 candidate now validates destinations in `go()` before changing page state. The page-loading effect independently revalidates the current page against the authenticated account role and platform-role requirement before calling `load()`. Rejected page state is reset to Overview and a non-sensitive access message is shown. MAC/MAD remain limited to `master_admin` and `admin`; Platform Administration additionally requires `platform_admin`.

This is frontend defense-in-depth only. Server-side authorization remains authoritative. The tests are source-contract checks, not browser or HTTP authorization tests.

## Verification

- Focused route-access contracts: **3 passed, 0 failed**.
- Declared `npm run test:offline`: **252 passed, 0 failed, 0 skipped**.
- `npm run build`: blocked before project compilation with `TS2688: Cannot find type definition file for 'vite/client'`.
- Browser E2E, live API/MongoDB, tenant-negative authorization, deployment and production acceptance: not run.

## Changed-file SHA-256

- `src/App.tsx`: `cda16b3490561f033f41917b0bb7eed4c3d8d8629b2cf79df29e04c8fc7d13cb`
- `package.json`: `699848bf2e5d2ba86ed5fbee27833bc869654ea071759d6a68181528f9c45a67`
- `scripts/frontend-route-access-guard-tests.mjs`: `e5bb3e30d368d9c2d7569d5a4deca1a573b0aa62e1105dd26b9404d54ab5c172`
- Offline test log: `6e5953030127a932b93a58b0f3eb199e56f557da1e7177bb966f22f2600ef88e`
- Patch ZIP: `1f7906e38fee3c9b35a6e5bfc8012c4ea9c96ccdd831951e51561cfec523bad8`

## Integration status

Candidate-only; not committed as application source and not integrated into canonical `main`. This patch does not establish a complete frontend, source-lineage reconciliation, a dependency-backed build, browser/runtime acceptance or production readiness. Production remains **NO-GO**.
