# Round877 — canonical-main responsive correction and documentation reconciliation — 2 January 2027

**Canonical merge commit:** `3040fa61e624dec188c69d93eb1e92ef4422c53a`  
**Application PR:** [#1228](https://github.com/AMMBureau/ammbureau/pull/1228) — merged  
**Previous documentation checkpoint:** Round876

## Source correction

A fresh source inspection after Round876 found that the documented dynamic viewport enhancement was not actually loaded by the canonical frontend entry point. The app shell still relied on the legacy `100vh` rule, and the mobile drawer and nested country-results viewport did not have a feature-detected dynamic viewport override.

PR #1228 adds `frontend/src/responsive-viewport.css`, imports it from `frontend/src/main.tsx`, and applies `100dvh` under feature detection to the app shell and fixed drawer, with a bounded dynamic viewport height for nested country results. Existing `100vh` declarations remain as fallbacks. Regression contract tests cover feature detection, all three responsive surfaces, fallbacks and entry-point loading.

## Verification evidence

Exact PR-head checks passed:
- Frontend build, TypeScript and configured frontend test suite: run [53289012225](https://github.com/AMMBureau/ammbureau/actions/runs/53289012225).
- Navigation tests: run [53289012260](https://github.com/AMMBureau/ammbureau/actions/runs/53289012260).
- Recovery governance: run [53289012196](https://github.com/AMMBureau/ammbureau/actions/runs/53289012196).

PR #1228 merged to canonical `main` as `3040fa61e624dec188c69d93eb1e92ef4422c53a`. Post-merge canonical-main checks passed:
- Frontend build and tests: run [53289133659](https://github.com/AMMBureau/ammbureau/actions/runs/53289133659).
- Recovery governance, including tenant-isolation/privacy contracts and recovery artifact integrity: run [53289133523](https://github.com/AMMBureau/ammbureau/actions/runs/53289133523).

## Documentation reconciliation finding

The root README, implementation status, documentation audit register, global ecosystem register and documentation portal still displayed Round876 / the prior application source hash after the Round877 code merge. This report and its index/catalogue updates correct that stale pointer. A fresh post-merge full documentation-integrity scan must still run against the updated corpus; the prior Round876 scan is historical baseline evidence only, not a Round877 scan result.

## Remaining engineering and acceptance work

- Frontend remains a preview/navigation shell. Authenticated member/staff journeys, real API integration, physical browser/device E2E, screen-reader/keyboard/zoom/reflow and localization/RTL acceptance remain open.
- Backend caller cancellation is cooperative. Full ingress-to-response deadlines, body/auth/tenant/pool/query/write/transaction/commit/serialization/worker/shutdown budgets, non-cooperative adapter behavior, uncertain commit reconciliation, replica-set/failover/concurrency and saturation measurements remain open.
- FMP intake/reconciliation are evidence-recording foundations. Live funds acceptance, verified provider settlement, ledger posting, receipts, entitlements and payouts remain disabled pending legal, provider, accounting and operational acceptance.
- MAC/MAD vault provisioning, rotation/revocation/audit and provider adapters remain incomplete.
- Developer Platform, WordPress/WooCommerce, privacy/erasure/retention, cross-border enforcement, Agent/Telegram and historical recovery lineage remain active workstreams.
- All 97 security requirements remain **UNVERIFIED — NOT ACCEPTED**.
- Main branch protection remains disabled.
- Production remains **NO-GO**.

This checkpoint corrects a concrete responsive implementation/documentation mismatch. It does not claim that every frontend/backend issue or every ecosystem module is complete, nor that all 764 prior documentation files have received human semantic, legal and privacy review.
