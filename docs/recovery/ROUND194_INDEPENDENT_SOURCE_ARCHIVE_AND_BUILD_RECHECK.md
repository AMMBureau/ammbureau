# Round194 — independent source archive and build recheck

## Scope

This record documents a fresh, independent revalidation of the preserved Round20, Round23 and Iteration16 source archives, their offline candidate tests, JavaScript syntax, and the Round23 build/runtime preflight. It is an evidence update only. No application source was promoted to canonical `main`.

## Exact archive identity and integrity

| Candidate | Archive SHA-256 | ZIP entries | Normalized files | ZIP integrity |
|---|---|---:|---:|---|
| Round20 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | 244 | 233 | Passed |
| Round23 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | 250 | 239 | Passed |
| Iteration16 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | 176 | 163 | Passed |

All three archives were materialized from the project Library, hashed from their original bytes, extracted without errors, and passed Python ZIP CRC/integrity validation (`testzip() == None`).

## Independent normalized-path comparison

- Round20 and Round23 share 233 paths: 231 are byte-identical and two differ. Round23 contains six additional paths.
- Round20 and Iteration16 share 114 paths: 48 are byte-identical and 66 differ. Round20 has 119 paths not present in Iteration16; Iteration16 has 49 paths not present in Round20.
- The inspected core files `src/App.tsx`, `server/index.ts`, `server/tenantContext.ts`, `server/authorization.ts`, `server/models/Tenant.ts`, `server/security.mjs`, `scripts/security-tests.mjs`, and `scripts/tenant-query-safety-tests.mjs` are byte-identical between Round20 and Round23.
- Iteration16 has materially different versions of the product frontend, server bootstrap, tenant context, authorization and security modules. It also contains additional privacy and tenant-aggregation guard modules absent from the Round20/Round23 archive.
- These differences must be semantically reconciled. A wholesale overlay or a simple “newest archive wins” rule would risk losing product flows or security hardening.

## Fresh candidate-only verification

Environment: Node.js `v22.16.0`, npm `10.9.2`.

| Check | Result |
|---|---|
| Round23 `npm run test:offline` | 246 passed, 0 failed, 0 skipped |
| Iteration16 `npm run test:offline` | 117 passed, 0 failed, 0 skipped across its three chained test groups (102 + 6 + 9) |
| Round23 JavaScript syntax sweep (`.mjs` / `.js` in server, scripts and src) | Passed; zero syntax errors |
| Iteration16 JavaScript syntax sweep (`.mjs` / `.js` in server, scripts and src) | Passed; zero syntax errors |
| Round23 `npm run build` | Blocked: TS2688, missing `vite/client` type definitions |
| Round23 `npm run runtime:preflight` | 0/15 passed; 15 blocked |

The Round23 runtime preflight specifically found project dependencies absent (`vite`, `typescript`, React, Express, Mongoose, Vitest and tsx), no dependency lockfile, no Docker/Podman/MongoDB/ClamAV tools, and npm registry DNS `ECONNREFUSED`. No lockfile was fabricated. The test results above apply only to the named isolated candidate archives, not canonical `main`.

## Integration decision and next actions

1. Keep Round20/Round23 as the product-feature baseline for the inspected shared core, subject to complete source review.
2. Reconcile all 66 shared-path Iteration16 divergences individually; retain its stricter tenant, privacy, CSRF, proxy and aggregation protections where they are stronger, while preserving product flows that Iteration16 omits.
3. Reconcile subsequent security fixes already merged to `main` (including tenant-isolation and fail-closed member-privacy helpers) into the reviewed application candidate. Do not overwrite them with older archive copies.
4. Recover missing historical patch payloads/parents before claiming a complete Round24–Round30 or Round72–Round76 replay.
5. Restore a trusted npm registry or verified offline cache, install from the selected authentic manifest, generate a lockfile only after successful installation, and run full client/server builds.
6. Run disposable MongoDB/API, route-level authorization/tenant, privacy, audit/outbox, browser E2E, accessibility and staging acceptance against the exact integrated candidate.
7. Only then open/merge the complete application-source integration PR. Preserve the current production NO-GO gate.

## Current release boundary

This recheck improves source provenance and independently reproduces candidate-only offline checks. It does not import the full product frontend/backend into canonical `main`, repair the full dependency graph, provide a live MAC vault, provision Telegram, register a webhook, or verify the autonomous-agent lifecycle. Production remains **NO-GO**; no requirement is newly certified for production.
