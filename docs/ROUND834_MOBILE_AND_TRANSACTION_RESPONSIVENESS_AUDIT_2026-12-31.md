# Round834 — mobile navigation and backend transaction responsiveness

**Date:** 31 December 2026  
**Canonical base:** `dbc9d48ac6731eb438dedeb268071109233253d3`  
**Scope:** record PR #1123 mobile drawer background-scroll remediation, PR #1125 tenant transaction commit deadline, exact-head verification and release boundaries.

## 1. Mobile navigation background scrolling

PR #1123 merged as `7683c8d43f32d8b47f83b74381ec66eeed4159c9`:
- Locks `document.documentElement` and `document.body` overflow while the mobile navigation drawer is open.
- Restores the exact prior inline overflow values on close and effect cleanup.
- Applies `overscroll-behavior: contain` to the drawer to prevent scroll chaining.
- Adds source-level regression coverage for locking and restoration.

Exact-head checks passed:
- Frontend build, TypeScript/Vite and complete frontend/server test suite: [run 52903298807](https://github.com/AMMBureau/ammbureau/actions/runs/52903298807).
- Mobile navigation tests: [run 52903298784](https://github.com/AMMBureau/ammbureau/actions/runs/52903298784).
- Recovery governance: [run 52903298750](https://github.com/AMMBureau/ammbureau/actions/runs/52903298750).

Canonical-main post-merge checks passed:
- Frontend build/tests: [run 52903401188](https://github.com/AMMBureau/ammbureau/actions/runs/52903401188).
- Recovery governance: [run 52903401172](https://github.com/AMMBureau/ammbureau/actions/runs/52903401172).

This is a source-level and CI-verified correction. Physical iOS/Android Safari/Chrome testing, keyboard/screen-reader testing and zoom/reflow acceptance remain open.

## 2. Backend tenant transaction commit responsiveness

PR #1125 merged as `dbc9d48ac6731eb438dedeb268071109233253d3`:
- Sets MongoDB transaction `maxCommitTimeMS` to 10,000 ms for tenant mutation transactions.
- Extends the transaction-options regression test.
- Preserves driver-managed transaction retry and uncertain-commit semantics.

Exact-head checks passed:
- Recovery governance, including tenant/privacy and Round118/Round123 integrity: [run 52903441570](https://github.com/AMMBureau/ammbureau/actions/runs/52903441570).
- Notification outbox worker and tenant mutation transaction tests: [run 52903441491](https://github.com/AMMBureau/ammbureau/actions/runs/52903441491).
- Frontend build and complete frontend/server test suite: [run 52903441472](https://github.com/AMMBureau/ammbureau/actions/runs/52903441472).
- Member profile mutation transaction security: [run 52903441484](https://github.com/AMMBureau/ammbureau/actions/runs/52903441484).
- Audit integrity/data rights: [run 52903441475](https://github.com/AMMBureau/ammbureau/actions/runs/52903441475).
- FMP policy: [run 52903441488](https://github.com/AMMBureau/ammbureau/actions/runs/52903441488).
- MAC secret injection: [run 52903441445](https://github.com/AMMBureau/ammbureau/actions/runs/52903441445).
- MAD cleanup: [run 52903441492](https://github.com/AMMBureau/ammbureau/actions/runs/52903441492).
- Developer application registration: [run 52903441482](https://github.com/AMMBureau/ammbureau/actions/runs/52903441482).
- Member block security: [run 52903441523](https://github.com/AMMBureau/ammbureau/actions/runs/52903441523).
- Cross-border transfer authorization: [run 52903441560](https://github.com/AMMBureau/ammbureau/actions/runs/52903441560).
- Provider webhook inbox: [run 52903441554](https://github.com/AMMBureau/ammbureau/actions/runs/52903441554).
- WooCommerce webhook security: [run 52903441514](https://github.com/AMMBureau/ammbureau/actions/runs/52903441514).

The maxCommitTimeMS setting bounds the server-side commit command only. It does not bound callback execution, authorization callbacks, every database query, connection selection or network delays. It is not evidence that every backend operation is bounded. The transaction driver must continue to reconcile uncertain commit outcomes; no Promise.race timeout is applied to an atomic transaction callback.

Canonical-main post-merge workflows are triggered by the merge and must be checked independently before claiming post-merge acceptance.

## 3. Current responsive and runtime boundary

Frontend source now has regression contracts for 320px layout, horizontal overflow, topbar shrink, tablet/mobile gutters, touch target sizing, safe-area insets, reduced motion, keyboard drawer focus/escape/restoration and background-scroll locking. Browser-rendered cross-device acceptance remains outstanding.

Backend source has bounded frontend fetch/body-read deadlines, selected notification/webhook worker operation deadlines, a 10-second notification outbox query execution limit, and now a 10-second tenant transaction commit-command limit. These are selected operation-specific bounds, not a universal deadline guarantee.

The complete authenticated backend bootstrap, route composition, global authorization and deployed worker runtime remain unverified. The frontend remains a preview shell; authenticated product journeys remain outstanding.

## 4. Documentation and historical recovery

The latest successful whole-documentation-corpus scan on canonical main is Round833: 725 text files scanned, 993 repository-relative links checked, zero unresolved links, zero high-confidence credential-pattern findings, 699/699 catalogue entries, and public-channel validation for 24 pages/four official destinations. See [Round833](./ROUND833_LANDSCAPE_SAFE_AREA_FIX_AND_POSTMERGE_ACCEPTANCE_2026-12-31.md).

Automated integrity does not complete human semantic review of every historical document/archive member, duplicate/supersession reconciliation, full archive-member inventory, missing payload recovery or SHA-256 verification.

## 5. Repository governance blocker

Canonical `main` was rechecked after PR #1123 and still reports `protected=false`. Issue [#1](https://github.com/AMMBureau/ammbureau/issues/1) remains a P0 repository-administration blocker. The connected GitHub integration exposes no supported branch-protection/ruleset write action and cannot change the required repository administration setting. Do not report branch protection as enabled.

## 6. Parallel programme and release gate

Continue parallel implementation across authenticated frontend/API integration, backend bootstrap/routes/workers, identity and tenant security, member/discovery/introduction/Wali/verification/messaging/media/safety/moderation, chapters/community/commerce, FMP, Developer Platform, MAC/MAD, WordPress/WooCommerce, privacy/data-rights execution, jurisdiction enforcement, autonomous agents/channels, historical source recovery and documentation semantic audit.

All 97 original security requirements remain **UNVERIFIED — NOT ACCEPTED** until each is mapped to source provenance, reproducible tests and runtime/acceptance evidence. Production remains **NO-GO**.
