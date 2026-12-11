# AMMB Round166 — discovery filters and explicit privacy sharing

**Date:** 11 December 2026  
**Base candidate:** Round23 recovery archive  
**Base SHA-256:** 84506646bb31cfeeb224e1a044a52b229b6e3ffb7beaf86149eaf3282ef471  
**Disposition:** isolated candidate patch; source has not been committed to GitHub or integrated into canonical main.

## Change delivered in the isolated candidate

- Added member education field and discoveryEducationVisible opt-in flag (default false).
- Added language, education, marriage-goals and deen/values discovery filters.
- Search matching for language, education, goals and deen/values requires the matching explicit sharing flag to be true.
- Added safe regex escaping, saved-search persistence, frontend filters, profile edit controls and conditional card display.
- Discovery response projection strips hidden fields and all internal visibility flags.
- Retained existing active-candidate, tenant-scoped Mongoose middleware, profile visibility, self-exclusion and bidirectional block constraints.

## Reproducible artifacts

- Round166 patch ZIP SHA-256: 8d8f862e98ce97616f9f5bfadb6d0b0142bc8838cfcfc42cab4abad7343adb0f
- Round166 full candidate ZIP SHA-256: 22c59909aae856a4f09c7331696659793aca616478edfb82e95d3b92b3b4d3d5
- Round166 verification evidence ZIP SHA-256: d768d2deb7e22fe03304f5b532def6911dea17ae7b7325251cdc77027dc67cff

The exact ZIPs and logs are conversation deliverables, not files committed to this repository. The patch manifest inside the candidate lists changed paths, sizes and SHA-256 hashes and identifies the Round23 base archive.

## Verification on the isolated candidate

- npm run test:offline: 255 passed, 0 failed, 0 skipped.
- Focused discovery/privacy tests: 8 passed.
- Holistic discovery safety tests: 13 passed.
- node --check: 73 .mjs files passed.
- TypeScript/TSX transpilation: 41 files, 0 syntax diagnostics. This is syntax validation, not a type-check.

## Remaining blockers

Runtime preflight remains 0/15 passed, 15 blocked. Local project dependencies and a lockfile are absent; npm registry DNS returns ECONNREFUSED; Docker, Podman, MongoDB and ClamAV are unavailable. Type-check, frontend/backend build, live MongoDB/API, browser, tenant-negative, query-performance and deployment tests remain unverified.

The missing Round30 source archive and subsequent source-lineage gaps also remain unresolved. Do not replay this candidate patch onto main or merge it as application code until the base lineage is reconciled and full runtime acceptance passes.

## Decision

This is a tested candidate-only discovery/privacy increment, not canonical integration or production certification. Production remains NO-GO.
