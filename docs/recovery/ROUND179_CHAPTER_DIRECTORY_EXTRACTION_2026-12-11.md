# Round179 — Regional chapter directory extraction (11 December 2026)

## Implementation

In the isolated Round170-derived candidate, extracted the read-only Regional Chapters view from the monolithic `src/App.tsx` into `src/components/ChapterDirectory.tsx`.

Preserved the displayed chapter fields (name, region, country, languages and currency), with the existing API responsible for data scoping. Added:
- an explicit accessible heading association;
- decorative icon hiding from assistive technology;
- a polite status announcement for the empty directory;
- two focused Node contract tests, included in `npm run test:offline`.

No runtime dependency was added.

## Verification

- `npm run test:offline`: **267 passed, 0 failed, 0 skipped**.
- The two new extraction/accessibility contract tests passed.
- Build/browser acceptance was not run; TypeScript/Vite build remains blocked by missing `vite/client` definitions.
- The previously reproduced runtime preflight remains 0/15 passed, 15 blocked. Do not interpret offline contract tests as live runtime verification.

## Patch artifact

`AMMB_Round179_Chapter_Directory_Extraction_Patch_2026-12-11.zip`

SHA-256: `6b04ebe63ac6adecafda74f68c3559dee2348a2f7c76314eb7a77e9ed20bc2b4`

## Integration boundary

This is a candidate-only patch based on the isolated Round170-derived source tree. Canonical `main` does not contain the application source tree; therefore this PR records evidence only and does not import application code. Source lineage recovery, reproducible dependencies, full build, browser acceptance, live MongoDB/API and tenant-isolation tests remain outstanding. Production remains **NO-GO**.