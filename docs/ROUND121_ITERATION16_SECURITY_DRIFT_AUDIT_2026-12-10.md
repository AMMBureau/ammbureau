# Round121 — Iteration16 security-control drift against the Round20-derived candidate

**Date:** 10 December 2026  
**Scope:** Static source comparison of Round20, Iteration16 and the Round118 candidate manifest; offline suites were rerun separately in the Round20, Iteration16 and Round23 trees.  
**Disposition:** HIGH-PRIORITY RECONCILIATION FINDINGS; no application source changed.  
**Release decision:** PRODUCTION NO-GO.

## 1. Lineage finding

Round118's committed manifest identifies the Round23 archive as its parent. Round23's patch manifest identifies Round20 as its parent. More specifically, the Round118 manifest records the Round20 `server/index.ts` hash `0e00d003725faf2ef461b97b289eb599cade47aba7988dfc9dd16d2eb32eeda0` as the parent hash and `d7ff3ab26dba9a12dd259ccdbfc375b2f7a8d2f46bd164774096eb75ef19b062` as the Round118 candidate hash.

Therefore, the current Round118 recovery candidate is demonstrably Round20-derived; it is not a merge of Iteration16. The Round118 manifest itself states that the historical Round72–Round76 patch chain was not replayed. The Round118 manifest reports 254 offline tests passed, 71 JavaScript syntax checks passed, build blocked by missing `vite/client`, and runtime preflight 0/15 passed. Those are candidate-level results, not live runtime certification.

## 2. Confirmed source-control drift

The Round20/Iteration16 normalized comparison found 66 differing shared files, 119 Round20-only files and 49 Iteration16-only files. The Iteration16-only set includes a CI workflow, explicit CSRF and proxy-hardening tests, member privacy projection helpers/tests, a dedicated tenant aggregation guard, and active-request uniqueness preflights.

The route inventory comparison found 106 Express route declarations in Round20 and 79 in Iteration16. All 79 Iteration16 route declarations also appear in Round20; Round20 has 27 additional route declarations (including MFA, moderation and erasure-management endpoints). This does not mean Round20 contains all Iteration16 security controls: the model and middleware differences below show otherwise.

## 3. High-priority findings

### 3.1 Active-request race protection is absent in Round20

**DataRightsRequest**
- Round20 model: no `active` marker and no partial unique index for active account-deletion requests. The create route performs a read-before-create check; cancellation reads a document and then saves it.
- Iteration16 model: adds `active` and a unique partial index on `{ tenantId, accountId, requestType }` for active `account_deletion` requests. The route catches duplicate-key errors and cancellation uses a conditional update.

**VerificationCase**
- Round20 model: no unique partial index for active verification requests; the create route directly inserts after input validation.
- Iteration16 model: unique partial index on `{ tenantId, accountId, type }` for `pending` or `in_review`; the route maps duplicate-key errors to HTTP 409.

**WaliRelationship**
- Round20 model: no unique partial index for active Wali relationships; the route checks for an existing relationship before inserting.
- Iteration16 model: unique partial index on `{ tenantId, memberId }` for `invited` or `connected`; the route catches duplicate-key errors.

**Risk:** read-before-write checks alone do not prevent concurrent requests from both passing the pre-check. The Iteration16 constraints are a database-enforced concurrency control, not merely duplicate UI validation. These three controls should be reconciled into the selected source with legacy duplicate preflight and a safe index rollout; do not create unique indexes blindly against an uninspected production database.

### 3.2 Explicit cookie-CSRF middleware is missing from Round20

Iteration16 contains middleware for POST/PUT/PATCH/DELETE requests that checks browser session-cookie use and requires a matching Origin or Referer. Round20 has CORS configuration and rejects a present mismatching Origin, but the inspected startup middleware does not contain the explicit cookie-CSRF guard.

SameSite cookie settings and CORS are relevant defenses, but they do not make the missing explicit middleware equivalent by themselves. Port or deliberately replace this control only after testing cookie-authenticated browser mutations, bearer-only clients, absent Origin, Referer fallback, malformed Referer and cross-origin requests.

### 3.3 Tenant aggregation guards differ

Round20's `tenantQuerySafety.mjs` recursively blocks cross-collection and write stages (`$lookup`, `$unionWith`, `$graphLookup`, `$out`, `$merge`) and rejects update pipelines / unsafe tenant field changes.

Iteration16's `tenantAggregationGuard.mjs` additionally rejects invalid pipeline/stage structures and positional or unscoped operators including `$search`, `$searchMeta`, `$geoNear`, `$vectorSearch`, `$changeStream`, `$collStats`, `$indexStats` and `$documents`, including nested occurrences.

The two guards are not interchangeable. Preserve Round20's update-safety behavior while evaluating and porting the additional aggregation restrictions with explicit tests for supported Mongoose/MongoDB versions.

### 3.4 Proxy trust contract changed

Iteration16 makes Express proxy trust opt-in via `TRUST_PROXY=1`; its Nginx config overwrites `X-Forwarded-For` with the direct client address. Round20 sets `trust proxy` to one hop unconditionally and its Nginx config appends using `$proxy_add_x_forwarded_for`.

Round20's Compose topology documents a private API behind Nginx, but the trust contract is less explicit and differs from the Iteration16 hardening. Verify the actual deployment topology and spoofed-header behavior before accepting the Round20 configuration.

### 3.5 Browser CSP is weaker in Round20

Iteration16's Nginx CSP uses self-only styles and restricts images to self/data/blob. Round20 permits `'unsafe-inline'` styles and HTTPS images. This may have been an intentional UI compatibility choice, but it relaxes the earlier policy and must be justified against the actual frontend asset/style requirements and tested in a browser.

### 3.6 Member discovery privacy has different implementation shape

Iteration16 has an explicit allowlist projection helper and dedicated member-discovery privacy tests. Round20 implements an inline projection with opt-in visibility flags in the discovery route and escapes user-provided country/region regex filters. This is not classified as a confirmed disclosure defect; the missing dedicated helper/test lineage must be reconciled and equivalent negative tests retained.

## 4. Reproduced offline evidence

| Snapshot | Offline tests | Result |
|---|---:|---|
| Round20 | 244 | 244 passed, 0 failed, 0 skipped |
| Iteration16 | 126 | 126 passed, 0 failed, 0 skipped |
| Round23 (Round20 + verified overlay) | 246 | 246 passed, 0 failed, 0 skipped |

These suites are source-contract/offline checks. They do not prove that MongoDB unique indexes exist in a live database, that migrations are safe, or that CSRF/proxy/CSP controls behave correctly in a running deployment.

## 5. Required remediation sequence

1. Preserve both archives and build the per-file provenance ledger; do not overlay one archive on the other.
2. Port the three active-request uniqueness contracts into the selected candidate, including active-state transitions, duplicate-key handling, legacy duplicate preflight and index rollout tests.
3. Reconcile Iteration16's CSRF middleware with Round20's CORS/session behavior and add negative tests.
4. Merge tenant aggregation protections without removing Round20's update-pipeline and tenantId mutation guards.
5. Verify proxy trust against Compose/Nginx topology and spoofed X-Forwarded-For tests; choose one documented trust model.
6. Review CSP relaxation against the actual frontend; keep the strictest compatible policy.
7. Restore source-audit inventory and CI coverage where still relevant; run the complete merged offline suite.
8. Only after source lineage is resolved, run dependency installation/build, disposable MongoDB replica-set index/migration tests, API security and browser E2E. Keep all application changes on an isolated review branch until repository protection and acceptance gates are satisfied.

## 6. Limits

- This is a focused comparison of Round20, Iteration16 and the Round118 manifest, not a complete semantic review of all 85 original archives.
- Findings are source-level drift observations; no live exploitability or runtime behavior is claimed.
- No application source was changed, merged or deployed by this report.
- The Round72–Round76 patch chain remains unreplayed according to the Round118 manifest.
- Production remains **NO-GO**.
