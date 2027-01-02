# Round867 — ROI shadow snapshot query bounds and parallel engineering checkpoint

**Date:** 2 January 2027  
**Canonical base:** `09d98d815a0fe36ff7a9eb4ca76b910dc01878b9`  
**Code change:** [PR #1196](https://github.com/AMMBureau/ammbureau/pull/1196)  
**Status:** merged; exact-head tests passed; post-merge frontend and recovery checks are being verified.

## 1. Merged backend responsiveness increment

PR #1196 narrows two read-only lookups in `server/roiShadowSnapshotRecordingService.mjs`:

- **Idempotency replay lookup:** projects `tenantId`, `scenarioId`, `formulaVersion`, `inputHash`, `resultHash` and `snapshotVersion`.
- **Latest version lookup:** projects only `snapshotVersion`, while retaining descending version sort.
- Both reads retain tenant/scenario/formula predicates, the active transaction session and the existing 10-second `maxTimeMS` deadline.
- Both use Mongoose `lean()`; the service fails closed when projection, sort (for the version read), deadline, session or lean support is missing.
- Tests assert both exact projections, transaction-session binding, query deadline, lean execution, replay/version behavior and fail-closed adapter behavior.
- The service test is included in tenant-query CI.

**Exact PR-head workflows:** frontend build/tests run 53263850836; tenant-query safety run 53263850305; FMP policy run 53263850279; recovery governance run 53263850329. All passed.

The tenant-query workflow executed **332 tests: 332 passed, 0 failed, 0 skipped**. This includes the new ROI shadow snapshot read-contract test.

**Merge commit:** `09d98d815a0fe36ff7a9eb4ca76b910dc01878b9`.

This is a query-payload and Mongoose-hydration reduction for two synthetic/shadow snapshot reads. It is not a measured latency, throughput or production-load improvement. ROI snapshots remain synthetic/shadow-only; no entitlement, payable instruction, live ledger posting, payment or payout is enabled.

## 2. Cumulative FMP query-responsiveness work

Together with PR #1194, the current main branch now has separate, tested query-bound increments for:
- ACC contribution-intake idempotency replay.
- MAD demo-cleanup receipt idempotency replay.
- FMP shadow finance journal idempotency replay.
- FMP synthetic ROI snapshot replay and latest-version reads.

These changes preserve tenant predicates and their existing transaction/deadline contracts. They reduce selected result payloads and Mongoose hydration. They do not prove global backend responsiveness, because live MongoDB replica-set, concurrency, queue/pool, route/worker and p50/p95/p99 load evidence remains outstanding.

## 3. Documentation and programme status

Round866's merged documentation checkpoint records a 755-file docs corpus, 729/729 indexed files, 1,040 local links, zero unresolved links, zero secret-pattern findings, 24 public pages and four official-link destinations. Those automated checks validate inventory/link/pattern integrity, not the truth or legal correctness of every historical document.

The parallel engineering programme remains active across frontend/browser acceptance, backend runtime and performance, CP/ACC/AROC/AROCC/ADW, Developer Platform, WordPress/WooCommerce, MAC/MAD, privacy/jurisdiction, agent/Telegram, recovery and semantic documentation review.

## 4. Open gates and non-claims

- No browser/device E2E or full authenticated member journey is established.
- No live MongoDB replica-set/concurrency/load benchmark or end-to-end p50/p95/p99 result is claimed.
- The full server bootstrap, authenticated routes/workers and root production build graph remain unverified.
- CP/ACC/AROC/AROCC/ADW are not an operational contribution-to-settlement lifecycle; live funds, returns and payouts remain disabled.
- Full 97-requirement evidence acceptance, historical source-lineage reconciliation, repository protection/ruleset and jurisdiction/provider/custody approvals remain open.

**Release decision: Production NO-GO.** PR #1196 is an incremental, CI-tested read-path optimisation, not production activation or completion of the FMP lifecycle.


## 5. Post-merge documentation integrity acceptance

After Round867 was merged, the canonical-main documentation workflow passed:
- **756** text files scanned.
- **730/730** eligible files present exactly once in the searchable catalogue; no catalogue errors.
- **1,042** local links checked; **0** unresolved local links.
- **0** secret-pattern findings.
- **24** public pages and **4** official-link destinations validated.

These automated results establish catalogue, link, secret-pattern and public-link checks only. They do not replace human semantic, legal, privacy or factual review of all documents.
