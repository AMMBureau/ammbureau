# Round441 — Round20/Iteration16 semantic source triage (21 December 2026)

## Purpose and decision

This report advances the exact inventory comparison in [Round440](./ROUND20_ITERATION16_EXACT_SOURCE_INVENTORY_COMPARISON_2026-12-21.md) from byte-level differences to an initial semantic triage of high-risk shared files.

**Decision: do not wholesale-overlay Iteration16 onto Round20, and do not promote either archive directly to canonical application source.** Iteration16 contains worthwhile security hardening, but it also removes material authentication, MFA, moderation, evidence, erasure, authorization and client-transport capabilities. The correct next step is a path-by-path, function-by-function reconciliation against the canonical main tree and later verified patches, with tests for every accepted behavior.

This is a static comparison of two checksum-verified historical archives. It is not a live application test, a complete semantic review of all 66 divergent paths, or approval to deploy.

## Verified inputs

| Candidate | SHA-256 | Inventory |
|---|---|---:|
| Round20 full project | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | 233 project files |
| Iteration16 recovery | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | 163 normalized project files |
| Round23 recovery patch | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | 250 ZIP entries |

Round20 and Iteration16 share 114 normalized paths: 48 byte-identical and 66 byte-different. Round20-only paths: 119. Iteration16-only paths: 49. ZIP integrity checks passed in the prior inventory run. The Round23 patch manifest declares Round20 as its parent; its three manifest-listed changed files matched the declared sizes and hashes. A separate manifest/archive discrepancy remains documented in Round440.

## Semantic findings and provisional dispositions

### 1. Server bootstrap: major capability regression risk

Files: `server/index.ts`

- Iteration16 removes imports for evidence storage and its scanning/hash/key helpers.
- It removes moderation case, moderation evidence and moderation appeal models from the bootstrap imports.
- It removes erasure legal-hold, erasure-plan and erasure-receipt models and the erasure policy inventory/readiness helpers.
- It removes multiple moderation workflow helpers, including appeal claim/decision/submission, enforcement compensation, report-case creation, suspension expiry, evidence-upload compensation, and role/chapter commit helpers.
- It removes TOTP/MFA crypto imports from the bootstrap.
- Iteration16 also introduces valuable changes: conditional reverse-proxy trust, browser-cookie mutation Origin/Referer CSRF checks, stricter production JWT secret rejection, and explicit security headers.

**Disposition:** selectively port and test the hardening; do not accept the bootstrap deletions as a complete replacement. Reconcile each removed route/helper/model call site against the current canonical tree and later patch lineage. Confirm that body-size limits still support evidence upload if evidence functionality is restored; Iteration16's global 300 KB JSON limit cannot simply replace the prior evidence-specific allowance without a separately designed upload path.

### 2. Session/MFA security: critical regression risk

File: `server/security.mjs`

- Iteration16 removes the `additionalClaims` argument from `signSession` and no longer spreads those claims into the signed payload.
- It removes the RFC 6238 TOTP secret generation, Base32 decoding, code generation and verification helpers.
- It removes MFA secret encryption/decryption helpers.

Round20 file SHA-256: `35b960fd9c1150567b577c96c2cebe7584c03f1db4a86e4fe389a01e2d521aef`.
Iteration16 file SHA-256: `00664d7ea9e0905a3d31542fcc8ec388ce35161001fe2f10cfa631901a8196d3`.

**Disposition:** reject deletion of MFA/session capabilities unless an equal-or-stronger replacement is identified and proven in the same lineage. Trace every caller of `signSession`, session claims, session versioning, TOTP and encrypted MFA secrets. Required tests: deterministic token claims, signature verification, MFA enrollment/confirmation/step-up/disable, secret-at-rest encryption, recovery codes, session revocation and backward-compatible session handling.

### 3. Authorization: privilege and capability regression risk

File: `server/authorization.ts`

Iteration16 removes permission identifiers for:
- `moderation.case.manage`
- `moderation.evidence.read`
- `moderation.appeal.review`
- `moderation.enforcement.manage`
- `notifications.delivery.read`
- `privacy.deletion.review`

It also narrows the `admin` and `master_admin` permission arrays. This may be intentional least-privilege tightening, but it is not safe to treat as a drop-in replacement: routes and workflows can become unreachable or fail closed in ways that strand moderation, delivery operations or privacy requests.

Round20 file SHA-256: `fadab0457e1310f82bf71fa28fd9a518389fbc502102733f525153dfd9ff67ff`.
Iteration16 file SHA-256: `0e83b554290f8217d40845a11b2ebf87fd52c16cc824a5457667c3211c59c742`.

**Disposition:** map every permission to route, role, UI action and test. Preserve least privilege, but restore named capabilities only for explicitly authorized roles. Add deny-by-default and positive/negative role matrix tests, including platform admin, tenant admin, moderator, reviewer, member and cross-tenant attempts.

### 4. Tenant context/query safety: mixed change; promising hardening requiring adversarial tests

File: `server/tenantContext.ts`

Iteration16 adds or changes:
- trusted-context stamping of demo metadata on new documents and insertMany rows;
- rejection of update pipelines and replacement updates;
- protected-path checks for tenant/demo metadata, including nested paths and rename targets;
- explicit disabling of replaceOne/findOneAndReplace;
- additional query operation coverage for findOneAndRemove and count.

It also changes the aggregation guard from `hasUnsafeTenantAggregation` to `findProhibitedTenantAggregationStage`, and changes query-operation coverage and upsert handling. These are not equivalent by name alone. The new guard and every supported operation must be examined for bypasses, query middleware behavior and Mongoose-version compatibility.

Round20 file SHA-256: `4275596bf8cf7712251e19e2739daeeb8a82246934e4f5f76fe8761035ed552b`.
Iteration16 file SHA-256: `332717aba74c8c8d38f37bc53bc9517aafe75c94d1e5c6a91893a57c6283d122`.

**Disposition:** candidate for selective port after adversarial contract tests. Test nested update paths, $rename source and target, $setOnInsert, upsert stamping, bulk writes, insertMany, every query method, aggregation stages, lookup/unionWith/graphLookup, replacement operations, malicious getters/proxies, absent tenant context, and two-tenant negative isolation. Verify demo metadata cannot be client-forged or cleared.

### 5. Account model: MFA and moderation state removed

File: `server/models/Account.ts`

Iteration16 removes the block count field, moderation suspension case reference, MFA-enabled flag, encrypted active/pending MFA secrets, pending expiry and recovery-code hashes.

**Disposition:** do not accept as replacement until all removed data fields are shown to be migrated to an authoritative equivalent and all callers, indexes, enrollment and suspension workflows are reconciled. Data migration and compatibility tests are mandatory.

### 6. Member model: privacy preference schema migration

File: `server/models/Member.ts`

Iteration16 replaces multiple independent discovery visibility booleans (bio, deen, family and goals) with a nested `discoveryFieldVisibility` schema that also declares per-field visibility controls.

**Disposition:** potentially a better extensible model, but requires a migration plan preserving existing member choices, safe defaults, API/UI mapping, export/delete behavior and tests proving no previously hidden field becomes visible during migration or fallback.

### 7. Data-rights request model: useful uniqueness protection, migration required

File: `server/models/DataRightsRequest.ts`

Iteration16 adds an `active` field and a partial unique index for one active account-deletion request per tenant/account/request type.

**Disposition:** candidate for adoption after a duplicate-active-row preflight, migration/backfill, index-build rehearsal, retry/idempotency tests and verification that completed/cancelled requests do not block legitimate future requests. Do not build the index before checking existing data.

### 8. Frontend API client: resilience regression risk

File: `src/lib/api.ts`

Iteration16 removes:
- safe API path validation;
- 30-second request and 120-second upload timeouts;
- caller AbortSignal propagation and cancellation distinction;
- structured network and response-read errors;
- non-JSON response handling.

It leaves a much smaller fetch/JSON wrapper.

**Disposition:** retain the Round20 resilience behavior unless equivalent safeguards exist in the canonical current client. Reconcile safe-path validation, bounded request durations, upload-specific limits, cancellation, non-JSON responses and typed error metadata. Add tests for malformed paths, network failure, timeout, caller cancellation, upload timeout, JSON/non-JSON success and failure, and response-body read failure.

### 9. Build scripts and environment documentation: incomplete replacement risk

Files: `package.json`, `.env.example`

- Iteration16 narrows `build:server` copying to three explicit MJS files; verify every runtime-imported MJS module is copied to the deployment artifact.
- Its `test:offline` command runs a different and narrower suite list. It adds valuable CSRF, source-audit, security-header, proxy-hardening, tenant-aggregation, bootstrap and discovery-privacy suites, but omits multiple Round20 test groups (including MFA crypto, notification leases, moderation workflows, evidence storage, erasure governance/lifecycle and compensation tests).
- Its `.env.example` is shorter and changes local Compose defaults, but omits multiple Round20 configuration descriptions/variables for app DB credentials, tenant defaults, legacy backfill, demo-data controls, evidence encryption/storage and scanner settings.

**Disposition:** merge test coverage by explicit inventory, not by replacing one test command with another. Verify build artifact closure from the actual import graph. Maintain a complete, secret-free environment-variable catalogue; placeholders must remain nonfunctional and must never resemble production credentials.

## Initial keep / port / reject / investigate register

| Area | Provisional action | Reason |
|---|---|---|
| CSRF Origin/Referer check | PORT + test | Valuable browser-cookie mutation protection; verify proxy/origin edge cases and bearer behavior. |
| Production JWT placeholder rejection | PORT + test | Valuable production fail-fast hardening. |
| Conditional proxy trust | PORT + deployment proof | Correct only when proxy topology and header overwrite behavior are verified. |
| Security response headers/CSP | PORT + browser compatibility tests | Preserve protections while checking required app resources. |
| Tenant/demo metadata update guards | PORT selectively + adversarial tests | Stronger protected-path intent; compare aggregation and Mongoose middleware coverage. |
| TOTP and MFA encryption removal | REJECT deletion | Material security capability loss absent equivalent replacement. |
| Evidence/moderation/appeal/erasure bootstrap removals | REJECT deletion pending proof | Removes product and safeguarding workflows. |
| Permission removals | INVESTIGATE + role matrix | May be least-privilege changes but can strand authorized workflows. |
| Account MFA/suspension fields removed | REJECT deletion pending migration | Data model capability loss. |
| Member visibility nested schema | INVESTIGATE migration | Potentially extensible; privacy defaults and legacy mapping must be proven. |
| Active data-rights partial unique index | PORT after preflight | Useful concurrency invariant; existing duplicate rows and lifecycle semantics matter. |
| API client timeout/cancel/path-validation removal | REJECT deletion | Reduces reliability and request safety. |
| Build copy/test script narrowing | INVESTIGATE and combine | Runtime artifact and test coverage must not silently shrink. |
| Environment guide omissions | REJECT omission | MAC and operations need a complete non-secret config inventory. |

## Parallel execution work packages

1. **Recovery and provenance:** finish all 66 path decisions; verify Round23 exact overlay and recover missing Round67/68, Round129–131, Round161–163 and Round72–76 payloads individually.
2. **Identity and authorization:** reconcile session claims, password lifecycle, MFA/passkeys, permission catalogues, role matrices and session revocation.
3. **Tenant/privacy/data rights:** reconcile tenant query guards, member visibility migration, consent, legal holds, export, erasure, deletion executor and evidence retention.
4. **Moderation and safeguarding:** restore/reconcile case, evidence, appeal, enforcement, Wali review and report workflows with human decision controls and durable audit.
5. **Frontend:** complete authenticated route/API wiring for all member, Wali, discovery, introduction, verification, safety, moderation and admin modules; keep preview-only controls clearly identified until backend integration.
6. **Autonomous agent:** implement durable task orchestration, scoped tools, approvals, memory/RAG isolation, cancellation, retries, human handoff, audit and secured Telegram adapter.
7. **MAC/MAD and deployment:** build provider-neutral deployment registry, secret references, env sync/drift, provider adapters, release/rollback, demo-data lifecycle and redacted operations.
8. **Build/runtime/release:** restore authentic dependency installation, complete server/web builds, disposable MongoDB/API/queue/object storage, browser E2E, two-tenant adversarial tests, backup/restore and operational runbooks.

These work packages can proceed in parallel, but source changes that share bootstrap, authorization, tenant context, audit, model or API contracts must be integrated serially through reviewed PRs.

## Canonical repository and release boundary

At this inspection, `main` is `695c90c815c4b774e4cf3648e5300d150f0744ac` (PR #445 merge). GitHub reports the branch as unprotected. The five currently open PRs inspected (#37, #43, #59, #60 and #149) are drafts or explicitly incomplete evidence/design candidates; none is eligible for blind merge. In particular, preserve their recovery evidence and integrity holds.

Canonical `main` includes selected frontend preview, backend/security/privacy contracts, models, governance docs and test foundations. This does **not** prove a complete authenticated product, fully integrated API/server runtime, live autonomous agent, live MAC/MAD control plane or production deployment.

**Production status: NO-GO.** Do not claim full implementation, live operation, compliance certification or production readiness until clean-install builds, runtime integrations, tenant isolation, security/privacy, browser acceptance, operational recovery and release governance all pass.

## Research baseline

The global ecosystem research remains consolidated in [Round438](./ROUND438_GLOBAL_MARKET_JURISDICTION_AND_PRODUCT_ARCHITECTURE_RESEARCH_2026-12-21.md), with the earlier 18-domain/26-workstream audits indexed in this directory. Round441 is a source reconciliation addendum, not a replacement for the global market, jurisdiction, competitor, standards or product research.

