# Round244 — Round20 / Iteration16 security and product-scope semantic triage

**Date:** 19 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Source artifacts:** Round20 SHA-256 `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`; Iteration16 SHA-256 `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`; Round23 candidate SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.

## Method and exact inventory

The three Library ZIPs were materialized as raw bytes. SHA-256 was computed independently and every ZIP passed `ZipFile.testzip()` with no corrupt member. The Round20 hash matches the Round23 patch manifest's declared parent hash exactly.

After stripping each archive's declared workspace root, Round20 has 233 files, Iteration16 has 163 files, and Round23 has 239 files. Round20 and Iteration16 share 114 paths: 48 byte-identical and 66 divergent; Round20 has 119 paths not in Iteration16, and Iteration16 has 49 paths not in Round20.

Round23 is the Round20 parent plus the three declared patch changes (`.env.example`, `package.json`, new `scripts/erasure-env-config-tests.mjs`) and six additional provenance/report files. The two existing source files differ from Round20 exactly as the Round23 manifest declares. This establishes archive parentage and patch artifact shape; it does not certify the full application.

## High-risk semantic findings from the first 66-path triage

Iteration16 is not a safe wholesale replacement for Round20. It contains useful hardening changes, but also removes or weakens material security and product capabilities. The following are direct source-diff findings:

| Area | Iteration16 delta against Round20 | Disposition |
|---|---|---|
| Session/MFA | `server/security.mjs` removes TOTP secret generation, verification, AES-GCM secret encryption/decryption, and support for additional session claims. | Preserve/reconcile MFA and claim controls; do not adopt the reduced file wholesale. |
| Authorization | `server/authorization.ts` removes moderation case/evidence/appeal/enforcement, notification-delivery and privacy-deletion permission identifiers and role grants. | Treat as permission-surface regression until mapped to every route and UI action. |
| API client | `src/lib/api.ts` removes safe-path validation, bounded request/upload timeouts, caller AbortSignal propagation, and normalized network/response errors. | Retain path validation and robust timeout/error handling; review any intentional interface changes separately. |
| Notification worker | `server/notificationService.ts` removes lease tokens, lease-conditional completion, lease-loss accounting, and provider idempotency key use. It retains an atomic pending-to-processing claim, but final writes are no longer lease-token guarded. | Concurrency and duplicate-delivery risk; restore a lease/claim token and idempotent provider contract with crash/retry tests. |
| Compose/database | `compose.yml` removes the dedicated least-privilege MongoDB application user/init script and the ClamAV/evidence-volume services; API uses the MongoDB root account. | Do not adopt this deployment topology; retain least privilege and evidence scanning/storage boundaries. |
| Server scope | `server/index.ts` removes MFA/evidence/erasure/moderation model and service imports, multiple moderation compensation/appeal helpers, route-specific rate limiters, and related routes/workflows. It adds a cookie-session CSRF Origin/Referer guard, CSP, and an explicitly controlled proxy trust setting. | Mixed change: retain and test the CSRF/CSP/proxy improvements, but do not lose moderation, erasure, MFA, evidence or route throttling functionality. |
| Tenant middleware | `server/tenantContext.ts` adds nested protected-path detection, rejects update pipelines and replacement updates, stamps tenant/demo metadata on upsert, and rejects replacement operations. | Candidate hardening worth porting after model-hook tests and exact parent replay. |
| Demo metadata | Iteration16 stamps trusted tenant-context metadata for new docs and insertMany; Round20 has different create/upsert behavior. | Reconcile against Round184/186 and current main tenant foundation; test document save, insertMany, nested updates, upsert and cleanup. |

Other divergences include root environment variables, package scripts/dependency graph, deployment docs, API docs, backlog/status/roadmap docs, nginx configuration, privacy/notification contract tests, and multiple Mongoose model schemas. These require individual provenance and behavioral review; matching filenames are not proof of semantic equivalence.

## Integration decision

1. **Reject whole-archive overlay** of Iteration16 onto Round20 or current `main`.
2. Use Round20 as the verified parent for the Round23 erasure-environment patch only; preserve the patch's exact three-file scope and rerun its focused test against that exact parent.
3. Port the Iteration16 tenant-middleware improvements only as a separate, parent-aware change with dedicated regression tests. Reconcile against the later tenant ownership hardening already merged to `main`.
4. Restore the removed MFA, permissions, moderation, erasure, evidence, notification lease/idempotency and API-client protections from their verified source lineage; do not infer missing behavior from docs alone.
5. Continue the remaining per-path review for all 66 divergent files, then resolve 119/49 one-sided paths and reconcile dependency manifests as a compatible set.
6. Only after a complete candidate is assembled on a non-production review branch should the full dependency install, typecheck/build, offline suite and disposable MongoDB/API runtime be attempted.

## Current canonical main and release boundary

The current `main` tree at the last recursive tree audit had 413 tracked files, 49 within frontend/server source directories, and no root `package.json`, root `package-lock.json`, or root `tsconfig.json`. The current frontend workspace passes its own CI but is a preview-only workspace; it is not the recovered complete application.

**Production remains NO-GO.** No archive comparison or offline test count proves a live authenticated multi-tenant deployment, complete autonomous agent lifecycle, Telegram provisioning, or production safety. Keep credentials and member data out of Git.
