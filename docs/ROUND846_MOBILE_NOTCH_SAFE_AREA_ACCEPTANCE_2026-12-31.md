# Round846 — mobile notch safe-area correction and post-merge acceptance — 31 December 2026

## Merged frontend correction

PR [#1151](https://github.com/AMMBureau/ammbureau/pull/1151) merged as `cfaafebbcbc97fca4d884d3ddfb207aaf1c262d9`.

The responsive shell already declared CSS safe-area insets, but `frontend/index.html` did not set `viewport-fit=cover`. The viewport declaration now opts into the full safe-area viewport behavior. On mobile layouts up to 760px, the top bar includes top/bottom device insets and page content reserves bottom inset space.

A regression contract was added to `frontend/tests/responsive-layout-contract.test.mjs`.

Exact-head checks passed:
- Frontend build/tests: [run 52916276498](https://github.com/AMMBureau/ammbureau/actions/runs/52916276498).
- Frontend navigation unit tests: [run 52916276614](https://github.com/AMMBureau/ammbureau/actions/runs/52916276614).
- Tenant isolation/privacy: [run 52916276549](https://github.com/AMMBureau/ammbureau/actions/runs/52916276549).
- Recovery artifact integrity and documentation invariants: [run 52916276549](https://github.com/AMMBureau/ammbureau/actions/runs/52916276549).

Canonical-main post-merge checks passed:
- Frontend build: [run 52916369062](https://github.com/AMMBureau/ammbureau/actions/runs/52916369062).
- Tenant isolation/privacy, recovery artifact integrity and recovery documentation invariants: [run 52916369364](https://github.com/AMMBureau/ammbureau/actions/runs/52916369364).

## Documentation corpus baseline

The latest completed canonical-main whole-corpus scan after PR #1150 reported:
- 737 text files scanned.
- 711 eligible documentation files and 711/711 catalogue entries.
- 1,019 local links checked; zero unresolved.
- Zero high-confidence secret-pattern findings.
- 24 public pages and four official destinations validated.
- Owner-supplied public-channel register and Metricool privacy redaction validated.

Automated catalogue, local-link and high-confidence pattern checks do not constitute semantic/legal review of every historical document, verify every external claim, or prove that missing historical source archives have been recovered.

## Responsive acceptance boundary

The merged correction and contract tests prove the intended source-level viewport and CSS declarations. They do not prove physical-device behavior across iOS/Android models, browser chrome, landscape orientation, screen zoom, assistive technology or embedded webviews. Physical-device/browser visual acceptance and complete authenticated user journeys remain open.

## Release and programme status

Main branch protection remains disabled (`protected=false`); administrator-only P0 [#1](https://github.com/AMMBureau/ammbureau/issues/1) remains open. All 97 security requirements remain **UNVERIFIED — NOT ACCEPTED**. Complete authenticated backend bootstrap/routes/workers, live database/worker acceptance, privacy export/erasure execution, MAC/MAD vault/deployment operations, live FMP accounting/payouts, Developer Platform/WooCommerce integration and historical recovery lineage remain outstanding. Production remains **NO-GO**.
