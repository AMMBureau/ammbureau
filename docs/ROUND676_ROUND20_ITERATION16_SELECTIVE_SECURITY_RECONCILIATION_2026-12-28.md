# Round676 — Round20 / Iteration16 selective security reconciliation — 28 December 2026

## Scope and execution

This is a path-level reconciliation pass against the recovered Round20 candidate and the recovered Iteration16 archive, not an application-source merge.

Runtime used: Node.js v22.16.0, npm 10.9.2.

Archives inspected:
- Round20 candidate ZIP: SHA-256 `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e`.
- Iteration16 archive: SHA-256 `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`.
- Round23 candidate ZIP: SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.

## Direct file comparison

The extracted Round20 candidate has 235 entries, including recovery metadata; Iteration16 has 163 entries. There are 114 shared normalized paths: 48 byte-identical and 66 divergent. Round20 has 121 paths not present in Iteration16, and Iteration16 has 49 paths not present in Round20. Counts include the recovery metadata files and therefore are not identical to historical normalized-source-only summaries.

## Reproduced offline tests

| Candidate | Command | Result |
|---|---|---:|
| Round20 | `npm run test:offline` | **244 passed, 0 failed** |
| Round23 | `npm run test:offline` | **246 passed, 0 failed** |
| Iteration16 | `npm run test:offline` | **126 passed, 0 failed** |

The Iteration16 script runs four sequential Node test groups (102 + 9 + 6 + 9 = 126). These suites are candidate-specific and must not be added together as one integrated app suite. None proves a full production build or live database/API/browser behavior.

## High-impact divergence findings

### 1. MFA and session security — retain Round20 behavior pending better evidence

- Round20 `server/security.mjs` includes TOTP generation/verification and AES-256-GCM MFA-secret encryption helpers.
- Iteration16's corresponding file removes those MFA helpers and removes the optional `additionalClaims` argument from `signSession`.
- Round20 hash: `35b960fd9c1150567b577c96c2cebe7584c03f1db4a86e4fe389a01e2d521aef`.
- Iteration16 hash: `00664d7ea9e0905a3d31542fcc8ec388ce35161001fe2f10cfa631901a8196d3`.
- Disposition: do not replace Round20's MFA/session security implementation with Iteration16's shorter file. Verify all call sites and tests before any later change.

### 2. Authorization and step-up — preserve stronger Round20 coverage

- Round20's permission catalog includes moderation case/evidence/appeal/enforcement, notification-delivery and privacy-deletion permissions.
- Iteration16 removes these permission names and role grants.
- Round20 authorization contract tests also accept optional `requireStepUp` middleware on sensitive tenant, platform and demo-data routes; Iteration16's patterns remove that middleware.
- Disposition: retain Round20's broader permission catalog and step-up coverage; independently validate route-by-route least privilege and do not assume broader grants are automatically correct.

### 3. Notification delivery concurrency — retain lease-token implementation

- Round20 `server/notificationService.ts` uses a generated lease token and lease-filtered finalization, bounded attempts and explicit lease-loss handling.
- Iteration16 removes the lease-token field and compare-and-set finalization, reclaims stale processing records using timestamps, and saves completion/failure through the document.
- Round20 model hash: `fbe5179cacf0e25827027be15fd889f54c3121e980f59588cad879e89a1cf867`.
- Iteration16 model hash: `6d86526e884fcdc416d8a9bc09ad78803b4be9f4446c653570197846813525de`.
- Round20 service hash: `5742c7ba2ea4a6eb074d1204ee72f95b42387dfeafe8be2ff97324c4a173c32d`.
- Iteration16 service hash: `1dced9c360166cb396d56485a0fe7d89f5ad07e0c34ddb28a90ccb40f1cb978e`.
- Disposition: do not promote Iteration16's service/model pair over Round20. Keep the stronger lease-token/CAS baseline and reconcile its worker behavior with the canonical outbox policy helpers and transaction design.

### 4. API client hardening — retain Round20 safeguards

- Round20 `src/lib/api.ts` validates API paths, uses request/upload timeouts, preserves caller abort semantics and normalizes response/network errors.
- Iteration16 removes path validation and timeouts and uses a simpler fetch/JSON path.
- Round20 hash: `344cc0472fdf12d8dfa893fb0a7e691c92915b0b6a0e802da8f28d5dbfafce17`.
- Iteration16 hash: `291338400f1b9f814f21c4e6ccd36e51c07a40608054ca6a7198fb74957bd7fb`.
- Disposition: retain Round20 API-client safeguards unless a later independently tested replacement preserves equivalent protections.

### 5. Tenant context — selectively evaluate Iteration16 improvements; do not wholesale-select either version

Iteration16 adds valuable protections:
- server-owned demo metadata stamping on every new document and insertMany row, including explicit clearing when no demo batch is in context;
- rejection of replacement updates and replacement query operations;
- explicit protection of tenant/demo metadata nested paths and `$rename` destinations;
- server stamping of tenant and demo metadata on upsert.

However, Iteration16 also changes aggregation handling from Round20's broader `hasUnsafeTenantAggregation` / `hasUnsafeTenantUpdate` gate to a prohibited-stage helper. Its exact allowed-stage behavior must be reviewed before adopting it. Round20 and Iteration16 hashes:
- Round20: `4275596bf8cf7712251e19e2739daeeb8a82246934e4f5f76fe8761035ed552b`.
- Iteration16: `332717aba74c8c8d38f37bc53bc9517aafe75c94d1e5c6a91893a57c6283d122`.

Disposition: selectively port the trusted metadata stamping and replacement-operation denial only after tests prove compatibility with the canonical tenant query/aggregation guards. Do not loosen aggregation/update restrictions to obtain those improvements.

### 6. Active data-rights uniqueness — preserve as a candidate delta, not a live migration

Iteration16 adds an `active` flag and a partial unique index for one active account-deletion request per tenant/account. This aligns with the existing main-branch active-request index preflight work, but needs compatibility review against current models, statuses, historical rows and migration semantics. It must not be applied to a live database from this archive comparison.

### 7. Safer tenant-isolation smoke test — adopt as a test-tooling candidate

Iteration16 requires an explicit API URL, explicit non-production opt-in and confirmation phrase; rejects production-like targets and remote targets without explicit staging permission; and refuses embedded URL credentials. This is a valuable safeguard for destructive test tooling. Validate IPv4/IPv6/private-network edge cases and test cleanup/retention behavior before promoting the script.

## Reconciliation decisions

| Area | Decision |
|---|---|
| MFA/TOTP/session security | Prefer Round20; Iteration16 drops helpers |
| Permission catalog and step-up | Prefer Round20 pending route audit |
| Notification lease/CAS | Prefer Round20 pending DB-backed race tests |
| API client path/timeouts | Prefer Round20 |
| Tenant metadata stamping | Selective Iteration16 port candidate; test before adoption |
| Tenant aggregation guard | Keep strictest proven guard; compare exact stage/update semantics |
| Active data-rights uniqueness | Preserve Iteration16 index as candidate delta; migration remains gated |
| Tenant-isolation smoke safety | Prefer Iteration16 opt-in safeguards after edge-case tests |
| Remaining divergent paths | Require per-file owner, behavior and test review |

## Next implementation gates

1. Build a path-by-path provenance manifest for all 66 divergent shared paths and all 49 Iteration16-only paths.
2. Reconcile tenant-context improvements against the current canonical `tenantQuerySafety` and aggregation policy modules.
3. Add executable regression tests for metadata spoofing, nested update paths, replacement operations, upsert stamping, aggregation stage restrictions and tenant boundaries.
4. Reconcile active data-rights indexes with existing active-request preflight before any migration design.
5. Preserve Round20 MFA, step-up, API-client and lease/CAS controls unless independently stronger replacements are proven.
6. Rebuild the isolated combined candidate from a manifest, then rerun all candidate suites and a reproducible dependency/build gate.
7. Keep canonical application source integration blocked until the exact combined candidate passes the full source-selection and security review.

## Status

- Round20 offline suite: PASS (244/244).
- Round23 offline suite: PASS (246/246).
- Iteration16 offline suite: PASS (126/126).
- High-impact security regressions identified: MFA helper removal, reduced permissions/step-up coverage, lease/CAS removal, API path/timeout removal.
- Selective Iteration16 improvements identified: tenant/demo metadata stamping, replacement denial, active deletion uniqueness, safer smoke-test opt-in.
- Full candidate build: NOT VERIFIED / previously blocked by missing `vite/client`.
- Live MongoDB, authenticated API and browser E2E: NOT VERIFIED.
- Canonical source integration: NOT DONE.
- Production: **NO-GO**.

No source archive was modified, no source tree was overlaid onto `main`, no secrets were accessed, and no live database or production service was changed.
