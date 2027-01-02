# Round873 — responsive drawer focus restoration and post-merge audit

**Date:** 2 January 2027  
**Canonical `main` inspected:** `0298a1a661db1cb0633520e782ae203bfc7ef4c3`

## 1. Canonical source and merged changes

Two changes were merged after the Round872 checkpoint:

- **PR #1215** — Round872 current-main ACC responsiveness and ecosystem audit, merged as `a2b11efd02eb8087622b072c3eca015d2029788e`.
- **PR #1216** — responsive drawer focus restoration, merged as `0298a1a661db1cb0633520e782ae203bfc7ef4c3`.

## 2. Frontend responsiveness defect fixed

The mobile navigation drawer already closed when the viewport crossed above 760px, but its close-state effect always attempted to restore focus to the mobile menu trigger. That trigger is hidden at desktop widths. The state transition could therefore leave keyboard focus associated with a non-visible control after a resize or orientation change.

The merged fix checks whether the menu trigger has a visible layout box before returning focus to it; if it is hidden at desktop width, focus moves to the main content landmark. Responsive, accessibility and mobile-navigation source-contract tests now assert both branches.

The initial PR test run exposed three existing source-contract assertions that required the old unconditional focus expression. Those assertions were updated to test the intended visible-trigger/main-landmark behavior. The final PR-head workflows and canonical-main workflows passed.

## 3. Exact workflow evidence

PR #1216 exact-head checks:
- [Frontend build and tests](https://github.com/AMMBureau/ammbureau/actions/runs/53277599179) — passed; **1,291 tests passed, 0 failed**.
- [Frontend navigation tests](https://github.com/AMMBureau/ammbureau/actions/runs/53277599233) — passed.
- [Recovery governance](https://github.com/AMMBureau/ammbureau/actions/runs/53277599232) — passed.

Canonical-main post-merge checks for `0298a1a661db1cb0633520e782ae203bfc7ef4c3`:
- [Frontend build and tests](https://github.com/AMMBureau/ammbureau/actions/runs/53277707709) — passed.
- [Recovery governance](https://github.com/AMMBureau/ammbureau/actions/runs/53277707718) — passed.

Round872 documentation post-merge checks:
- [Documentation library integrity](https://github.com/AMMBureau/ammbureau/actions/runs/53277677763) — passed.
- [Recovery governance](https://github.com/AMMBureau/ammbureau/actions/runs/53277677802) — passed.

## 4. Documentation inventory and audit boundary

The current recursive tree contains **1,240 entries** (1,203 files), including **760 files under `docs/`**, 88 under `frontend/`, 218 under `server/` and 24 under `integrations/`. Before Round873 is indexed, the searchable documentation catalogue contains **734 eligible entries**.

The Round872 exact-PR documentation workflow validated 734/734 catalogue entries and scanned 760 files; it reported zero secret-pattern findings and zero unresolved local links. The public validator also ran. These are automated integrity checks, not a line-by-line human semantic/legal/privacy review of every historical document, archive member or public claim.

The focused semantic review for this checkpoint covered `frontend/src/App.tsx`, the responsive regression contract, accessibility contract and mobile-navigation tests, plus the Round872 implementation/audit entry points. The fix is scoped to the preview shell's focus restoration. It does not establish complete browser/device, screen-reader, zoom/reflow or authenticated product acceptance.

## 5. Backend and parallel module programme

The ACC evidence-verifier deadline from Round872 remains in canonical source: 10-second default, 1–30 second server-side configuration, AbortSignal propagation and fail-closed timeout handling before reconciliation/audit persistence. This is a bounded service increment; production evidence adapters must honor cancellation.

Continue in parallel:
1. Complete frontend recovery, responsive browser/device matrix, accessibility, localization and authenticated member/staff journeys.
2. Complete backend bootstrap, authenticated route/worker graph, full-request cancellation, database pool/concurrency/replica-set tests and latency measurements.
3. Complete FMP CP, ACC, AROC, AROCC and ADW lifecycle; keep real funding, payable entitlements and payouts disabled until all acceptance gates pass.
4. Continue MAC/MAD vault, deployment adapters, environment sync and demo-data lifecycle.
5. Continue Developer Platform OAuth, webhook delivery/replay, application review and observability.
6. Continue AMMB Connect WordPress and WooCommerce packaging, multisite and provider-backed acceptance.
7. Continue privacy export/erasure, independent review, retention, legal holds and cross-border transfer enforcement.
8. Continue autonomous agent runtime, governed memory/tools, budget controls and Telegram webhook security.
9. Continue historical archive recovery, SHA-256 verification, patch replay and the 97-row evidence crosswalk.
10. Continue semantic/legal/privacy documentation review and public disclosure verification.

## 6. Release decision

All 97 security requirements remain **UNVERIFIED — NOT ACCEPTED**. The frontend remains a preview shell; the backend remains selected policy/model/service foundations rather than a verified complete authenticated production runtime. Physical-device/browser acceptance, complete application recovery, live database/provider acceptance, full historical lineage and semantic review remain open.

**Production remains NO-GO.** Passing focused CI does not waive runtime, security, legal, privacy, database, provider, monitoring, backup or rollback acceptance.
