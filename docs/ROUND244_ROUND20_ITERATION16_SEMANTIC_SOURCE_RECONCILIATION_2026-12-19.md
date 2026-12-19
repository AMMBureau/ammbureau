# Round244 — Round20 / Iteration16 semantic source reconciliation

**Date:** 19 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Canonical branch:** `main`  
**Scope:** independent archive integrity, normalized path inventory, API/model surface comparison and focused security-sensitive source review. No recovered application source was merged by this audit.

## Exact source artifacts and integrity

The three Library artifacts were materialized into a clean working directory and independently SHA-256 hashed. All ZIP CRC checks completed with no failing member.

| Artifact | Bytes | SHA-256 | ZIP entries |
|---|---:|---|---:|
| Round20 baseline | 1,317,096 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | 244 |
| Iteration16 snapshot | 1,700,529 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | 176 |
| Round23 candidate | 1,342,554 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | 250 |

The Round23 patch manifest identifies the exact Round20 SHA-256 as its parent. Its declared changes are `.env.example`, `package.json`, and the added `scripts/erasure-env-config-tests.mjs`. After normalized-root removal, Round23 contains all 233 Round20 paths plus six candidate/report/manifest files; two shared paths differ, matching the manifest. The declared three patch files and parent relationship are consistent with the archive comparison. This establishes artifact lineage, not production suitability.

## Round20 versus Iteration16 normalized inventory

| Measure | Result |
|---|---:|
| Round20 normalized files | 233 |
| Iteration16 normalized files | 163 |
| Shared paths | 114 |
| Byte-identical shared paths | 48 |
| Divergent shared paths | 66 |
| Round20-only paths | 119 |
| Iteration16-only paths | 49 |

The 66 divergent paths are not a mechanical merge list. They require path-by-path semantic review, dependency compatibility, security review and focused tests. Neither archive should be wholesale-overlaid onto the other.

## API and model surface comparison

A static extraction of Express route registrations from each exact archive produced:

| Surface | Round20 | Iteration16 |
|---|---:|---:|
| Explicit HTTP route registrations | 106 | 79 |
| Mongoose model files | 26 | 20 |
| `server/index.ts` bytes | 160,336 | 109,204 |

Iteration16 has 27 fewer explicit HTTP route registrations and six fewer model files. The missing route surface includes MFA setup/confirmation/disable/step-up, moderation case/evidence/appeal operations, erasure policy/legal-hold/plan endpoints, and other admin workflow routes. This is a static route/model inventory only; it does not prove that every registered route is correct or operational.

## Security-sensitive semantic differences observed

Iteration16 contains valuable security changes that are not present in the same form in Round20:

- Cookie-session mutation requests receive Origin/Referer validation for CSRF defense.
- Content Security Policy is added, and reverse-proxy trust is conditional on explicit `TRUST_PROXY=1`.
- `tenantAggregationGuard.mjs` recursively rejects cross-collection/write and positional/unscoped aggregation stages, including nested pipelines.
- `memberPrivacy.mjs` adds a discovery projection and escapes user-provided regex filters.
- Tenant-context hooks reject replacement updates and update pipelines, guard nested protected metadata paths and stamp demo metadata from trusted context.

Round20 retains materially broader product/security workflow coverage, including MFA, moderation cases/evidence/appeals, erasure policy/legal holds/receipts, notification delivery controls, and multiple moderation compensation/expiry workflows. Iteration16's smaller `authorization.ts` permission catalog also omits several moderation, evidence, appeal, notification-delivery and privacy-deletion permissions used by the broader Round20 surface.

These observations are not a blanket claim that one snapshot is safer. They show that a safe integration must preserve Round20 product capabilities while selectively reconciling and validating Iteration16 security hardening. Importing Iteration16 wholesale would discard important route/model/workflow surface; importing Round20 wholesale would omit later security changes.

## Supplemental high-risk semantic review

A companion Round244 report, [Round20 / Iteration16 security and product-scope semantic triage](./ROUND244_ROUND20_ITERATION16_SECURITY_SEMANTIC_TRIAGE_2026-12-19.md), records the detailed file-level findings for session/MFA cryptography and claims, authorization permissions, API-client path/timeout/error safeguards, notification lease/idempotency behavior, Compose database least privilege and evidence scanning, and tenant middleware. Those findings reinforce the no-wholesale-overlay decision. In particular, retain the stronger verified controls and feature surface rather than adopting the smaller Iteration16 snapshot as a replacement.

## Reconciliation decision

1. Preserve Round20 as the broad feature baseline and apply the manifest-verified Round23 overlay only to its exact declared parent.
2. Keep Iteration16 as a separate security-hardening lineage. Port changes individually after call-site, model, route, build and test compatibility review.
3. Prioritize the 66 divergent paths by security and data-integrity impact: `server/index.ts`, `server/authorization.ts`, `server/security.mjs`, `server/tenantContext.ts`, tenant query/aggregation guards, member privacy projection, account/member models, frontend API integration, dependency manifests and deployment configuration.
4. Preserve all 49 Iteration16-only paths for review. In particular, review its CSRF, proxy, privacy-projection, aggregation-guard and source-audit tests as candidate evidence for safe selective porting.
5. For every selected change, record source and parent hashes, exact patch bytes, conflict resolution, focused tests and a clean candidate-level suite before promotion through a review branch.
6. Do not merge the incomplete or integrity-held recovery PRs, and do not copy source files directly into canonical application paths outside the verified integration branch.

## Current canonical repository and release boundary

The latest frontend workspace CI and governance runs recorded in Round243 passed, including 23/23 frontend contract tests and the TypeScript/Vite build. Those checks cover the preview frontend package, not the recovered full application.

The canonical repository still lacks a root application `package.json`, root lockfile and root TypeScript configuration. The complete recovered frontend/backend source, authenticated route integration, live MongoDB/API, tenant-isolation runtime tests, privacy/erasure execution, MAC/MAD lifecycle, autonomous agent and Telegram provisioning remain unaccepted.

**Production remains NO-GO.** No deployment, live authenticated ecosystem, autonomous agent lifecycle or Telegram provisioning is certified by this report. Never commit secrets, credentials or private member data.
