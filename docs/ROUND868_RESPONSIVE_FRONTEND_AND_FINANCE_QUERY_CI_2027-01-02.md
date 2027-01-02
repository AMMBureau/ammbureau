# Round868 — Responsive frontend and finance query CI trigger acceptance

**Date:** 2 January 2027  
**Canonical base:** `355fde78a190e1400e861fd95081a3b4e3f809e5`  
**Code changes:** [PR #1199](https://github.com/AMMBureau/ammbureau/pull/1199), [PR #1200](https://github.com/AMMBureau/ammbureau/pull/1200)

## 1. Frontend short-landscape country catalogue defect

PR #1200 identified and fixed a CSS specificity defect. The Discover country catalogue defaults to expanded mode, and `.country-list.expanded` overrode the earlier short-landscape `.country-list` height cap.

The landscape rule now also applies `max-height: min(45dvh, 280px)` to `.country-list.expanded`, enables independent vertical scrolling and contains scroll chaining. Regression tests were added to both `frontend/tests/responsive-layout-contract.test.mjs` and `frontend/src/responsive.regression.test.mjs`.

Exact PR-head checks passed: frontend build/TypeScript/tests, navigation unit tests, tenant-isolation/privacy contracts, recovery documentation invariants and Round118/Round123 recovery artifact integrity. Canonical-main post-merge frontend build/tests passed and all three recovery governance jobs passed.

This is source/CSS and regression-test evidence. It does not substitute for Playwright/browser geometry tests, physical-device testing, screen-reader/keyboard/zoom acceptance or authenticated live discovery integration.

## 2. Backend tenant-query CI trigger gap

PR #1199 aligned the tenant-query workflow path filters with the test command:
- Added MAD demo-cleanup receipt service and test to both pull-request and main-push path filters.
- Added ROI shadow snapshot service/test and finance journal service/test to the main-push path filter.
- Kept the existing test command and test set unchanged.

Before the fix, the workflow command ran some tests whose source/test paths were not represented in the corresponding trigger filter. This could allow relevant changes to bypass the intended workflow.

Exact PR-head tenant-query safety run passed **332/332 tests**, with zero failures, cancellations or skips. Tenant-isolation/privacy and all recovery governance jobs passed. Canonical-main post-merge tenant-query, tenant-isolation/privacy and recovery governance checks passed.

This is CI enforcement coverage, not live database or end-to-end backend responsiveness acceptance.

## 3. Whole-ecosystem documentation baseline

The preceding Round867 canonical-main documentation scan validated 756 text files, 730/730 searchable catalogue entries with zero catalogue errors, 1,042 local links with zero unresolved links, zero secret-pattern findings, 24 public pages and four official-link destinations.

These are automated inventory, link, secret-pattern and public-destination checks. They do not prove semantic accuracy, completeness, legal correctness or privacy compliance for every historical document. Full human semantic review and requirement-to-source evidence mapping remain open.

## 4. Remaining programme and release boundary

Continue the parallel programme across responsive browser/device E2E and authenticated frontend journeys; backend runtime composition, route/worker latency, MongoDB pool/queue/concurrency and p50/p95/p99 benchmarks; CP/ACC/AROC/AROCC/ADW lifecycle; Developer Platform; WordPress/WooCommerce; MAC/MAD; privacy export/erasure; jurisdiction enforcement; autonomous agent/Telegram integration; historical source recovery; and semantic documentation review.

**Production remains NO-GO.** No real-device geometry, live MongoDB replica-set, provider sandbox, authenticated production journey, full server bootstrap or live funds/payout capability is claimed by this checkpoint.


## 5. Round868 PR-head whole-corpus integrity scan

The Round868 documentation workflow passed after the catalogue count correction:
- **757** text files scanned.
- **731/731** eligible repository files represented exactly once in the searchable catalogue; zero catalogue errors.
- **1,044** local links checked; **zero** unresolved local links.
- **Zero** secret-pattern findings.
- **24** public pages and **4** official-link destinations validated; owner-supplied channel register and Metricool privacy redaction checks passed.

This automated PR-head scan is not a full human semantic, legal, privacy or factual review of all files. The recovery governance workflow is separately required before merge.
