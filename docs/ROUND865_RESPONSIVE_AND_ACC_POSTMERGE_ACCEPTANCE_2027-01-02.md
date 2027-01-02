# Round865 — responsive frontend and ACC backend post-merge acceptance

**Date:** 2 January 2027  
**Canonical main before this documentation update:** `962faf7b32fb388c871d32144bc76fa14917484f`

## 1. PR #1190 — short-landscape frontend responsiveness

Merged to main at `da4c4e0fca45df55d4bcd0d1987177097537acb6`.

Exact PR head: `1685a8227a93e23ae588d211e3e056b1f9d6feac`.

Passed exact-head workflows:
- Frontend build, TypeScript and contract suite: `53249886200`.
- Frontend navigation unit tests: `53249886207`.
- Recovery governance: `53249886254`.
- Documentation integrity: `53249886202`.

The change explicitly hardens short landscape viewports up to 520 CSS pixels high, shrink-safe drawer flex sizing, independent navigation scrolling, safe-area padding, reduced drawer chrome and country-result list height. Both responsive source-contract suites passed.

**Boundary:** These are source-contract and build checks, not browser geometry assertions, automated device emulation, or physical-device acceptance. Those remain open.

## 2. PR #1192 — ACC intake replay query efficiency

Merged to main at `962faf7b32fb388c871d32144bc76fa14917484f`.

Exact PR head: `1a258a0097bd9946825a980c44232b1ade6a6991`.

Passed exact-head workflows:
- Tenant query safety, including ACC intake projection/lean contract: `53250294239`.
- FMP policy suite: `53250294241`.
- Frontend build, TypeScript and full contract suite: `53250294237`.
- Recovery governance: `53250294263`.
- Documentation integrity: `53250294206`.

The read-only idempotency lookup now projects only `tenantId`, `idempotencyKey`, `contributionId` and `payloadHash`, then calls `.lean()`. It retains the tenant-scoped `$or` predicate, 10-second `maxTimeMS` and transaction session. Tests assert the exact projection, query deadline, lean execution, replay behaviour and fail-closed adapter requirements.

**Boundary:** This reduces query payload and Mongoose hydration for one read. It is not a measured p50/p95/p99 latency result, a live replica-set concurrency test or a production load benchmark. ACC provider evidence verification and authenticated route/UI wiring remain incomplete. No receipts, entitlements, ledger postings or payouts are enabled.

## 3. Canonical-main post-merge acceptance

All five post-merge workflows passed on canonical main commit `962faf7b32fb388c871d32144bc76fa14917484f`:
- Tenant query safety: `53250351887`.
- FMP policy suite: `53250351921`.
- Frontend build and contract suite: `53250351904`.
- Recovery governance: `53250351866`.
- Documentation library integrity: `53250351911`.

The post-merge whole-corpus documentation scan reported:
- 753 documentation text files scanned.
- 727 searchable catalogue entries matched 727 eligible repository files.
- 1,037 local links checked; zero unresolved.
- Zero secret-pattern findings.
- 24 public pages and four official destinations validated.

The tenant/privacy contract suite and Round118/Round123 recovery artifact integrity checks also passed.

## 4. Documentation audit and programme status

The automated scan is an inventory/link/secret-pattern gate. It does not prove a human semantic, legal, privacy, security or factual review of every document and every embedded archive. The human review remains open and must continue in traceable batches.

Continue the parallel work programme:
- Frontend browser/device E2E, keyboard/screen-reader, accessibility, localization and live product integration.
- Backend representative p50/p95/p99, concurrency, replica-set, failure-injection, route deadline and pool/queue backpressure testing.
- CP, ACC, AROC, AROCC and ADW complete connected lifecycles with independent evidence, approvals and jurisdiction/provider controls.
- MAC/MAD secure vault, provider adapters, cleanup execution and retention evidence.
- Developer Platform, WordPress and WooCommerce lifecycle and production acceptance.
- Privacy export/erasure, audit integrity, recovery provenance, monitoring, backup/restore and rollback.
- Full semantic documentation review and stale-status reconciliation.

**Production remains NO-GO.** These merges close two scoped engineering defects; they do not establish full ecosystem operation, measured end-to-end responsiveness or production readiness.
