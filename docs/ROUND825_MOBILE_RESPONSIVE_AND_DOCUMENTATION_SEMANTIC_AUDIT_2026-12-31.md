# Round825 — mobile responsive acceptance hardening and documentation semantic audit checkpoint

**Date:** 31 December 2026  
**Scope:** mobile interaction sizing, narrow viewport navigation, latest whole-corpus documentation evidence and current ecosystem implementation boundaries.

## Frontend responsive change

PR #1100 merged to canonical `main` as `9cd74b2bc44a769306afd46d3dcb7ab2b244e4fe`.

Changes:
- Set a 44px minimum height for key mobile navigation, action, discovery and task controls.
- Set a 44px minimum width for compact icon buttons on mobile.
- Reduce breadcrumb width and top-bar spacing at 380px and below to preserve space for menu and account controls at the 320px baseline.
- Add responsive contract tests for the mobile touch-target baseline and narrow navigation constraints.

Exact-head PR checks passed:
- Frontend build and tests.
- Frontend navigation unit tests.
- Tenant isolation and privacy contract tests.
- Recovery documentation invariants.
- Round118/Round123 recovery artifact integrity.

This is responsive CSS and static contract coverage. It is not a browser/device acceptance report. Physical touch testing, browser viewport matrix, 200% zoom/reflow, visual regression, screen-reader testing and complete authenticated user journeys remain outstanding. Do not mark the frontend fully responsive or production-ready based only on these tests.

## Whole-corpus documentation evidence

The latest verified Round824 corpus scan remains the baseline:
- 690/690 eligible searchable catalogue entries validated.
- 716 text files scanned.
- 971 repository-relative link candidates checked.
- Zero unresolved local links.
- Zero high-confidence credential-pattern findings.
- 24 public pages and four official-link destinations validated.

The scanner deliberately includes historical patch payloads and the generated portal in the security-pattern scan while excluding them from ordinary local-link parsing where they are not rendered Markdown/HTML link sources. The credential detector is pattern-based; zero matches is not proof that every secret or sensitive datum is absent.

## Semantic review performed in this checkpoint

Reviewed the current documentation entry points and selected high-impact status reports:
- `docs/README.md`, `docs/INDEX.md` and the catalogue-validation workflow/script.
- Round824 documentation link triage and scan hardening.
- Round823 data-rights and erasure status reconciliation.
- Round820 whole-ecosystem and Telegram/MAC provisioning reconciliation.
- Round803 live-main source-boundary audit, treated as a dated historical snapshot rather than current status.
- `scripts/audit-docs-corpus.mjs` and `scripts/validate-public-channel-links.mjs`.

Confirmed boundaries:
- The searchable catalogue count of 690 is a distinct metric from 716 text files scanned and the total 716 paths under `docs/`; these counts have different scopes and must not be conflated.
- Round824 corrects earlier link warnings and scan-counter reporting; its zero-unresolved result is based on the corrected exact-head scan, not the first scan.
- Round823 correctly distinguishes data-rights request and erasure-preview service/CI foundations from authenticated routes, actual export/erasure execution and live database acceptance.
- Round820 correctly distinguishes MAC policy/injection foundations from a deployed vault adapter, write-only route, provider adapter and verified Telegram secret provisioning.
- Round803 is explicitly a dated source-boundary snapshot and should not be rewritten as though it described current main. Later reports supersede only the status observations they explicitly reconcile.
- The current frontend remains a preview shell; account/role/tenant controls are not production authorization. Lifecycle contracts and policy/service tests do not establish connected authenticated runtime.

This is a focused semantic reconciliation, not a claim that every one of the 716 text files has received a human line-by-line legal, security and implementation review. Remaining semantic work must proceed in indexed batches, retaining source links and recording contradictions/supersession rather than silently rewriting historical evidence.

## Current backend and ecosystem acceptance boundaries

PR #1099 merged as `478ff1a665aaa888d7a54ba2840a9fcd5682b54b`, requiring snapshot read concern, majority write concern and primary read preference in the shared tenant mutation transaction. The post-merge workflow set passed. Shared-helper adoption across every mutation handler, DB least privilege and real MongoDB replica-set failure injection remain outstanding.

The following remain non-production until proven with authenticated runtime and acceptance evidence:
- Root server bootstrap, route registration and complete middleware composition.
- Frontend-to-backend authenticated browser journeys and API integration.
- Complete tenant/role/object authorization and all critical mutation-to-audit/outbox call sites.
- Database replica-set behavior, migrations/indexes, failure injection, backup and recovery.
- Privacy export and erasure execution, retention and backup propagation.
- MAC vault/provider deployment adapters and verified secret provisioning.
- MAD authenticated cleanup executor and irreversible-operation safeguards.
- FMP operational accounting, compliance approvals and payouts (no live payouts enabled).
- Developer Platform OAuth route composition, credential lifecycle and third-party onboarding.
- WordPress/WooCommerce complete connected plugin lifecycle.
- Jurisdiction policy runtime and universal outbound-data enforcement.
- Telegram provisioning and operational bot activation.
- Historical source archive recovery and full 97-requirement source-to-acceptance reconciliation.

All 97 original requirements remain UNVERIFIED — NOT ACCEPTED unless individually promoted by new evidence. Production remains **NO-GO**.

## Parallel next increments

1. Continue browser-level responsive acceptance and address defects found at 320px, 360px, 390px, tablet and desktop breakpoints.
2. Continue backend deadline, transaction and failure-path review, prioritizing shared dependencies and actual call-site adoption.
3. Continue the documentation semantic review in batches indexed from `docs/INDEX.md`, checking claims against current code, workflows, issues and source evidence.
4. Continue authenticated application composition and module integration only where the route, identity, tenant scope, persistence and operational dependencies are established.
5. Keep recovery, MAC/MAD, FMP, Developer Platform, WordPress/WooCommerce, privacy and jurisdiction work moving in parallel; preserve explicit blocked/partial states.

## Evidence links

- [PR #1100 — mobile touch target and 320px navigation](https://github.com/AMMBureau/ammbureau/pull/1100)
- [PR #1099 — majority-acknowledged audit transactions](https://github.com/AMMBureau/ammbureau/pull/1099)
- [Engineering programme issue #91](https://github.com/AMMBureau/ammbureau/issues/91)
- [Audit-integrity issue #32](https://github.com/AMMBureau/ammbureau/issues/32)


## Round825 exact-head corpus verification

After adding this report to the searchable catalogue and reconciling `docs/README.md` and the catalogue byte-size metadata, the documentation workflow passed on canonical main commit `029b42d42e95eeed0054ca36f6018b3a2873fc21`.

Exact workflow: [Documentation library integrity](https://github.com/AMMBureau/ammbureau/actions/runs/52883664957).

Verified results:
- 691/691 eligible searchable catalogue files; 691 unique paths; no catalogue errors.
- 717 text files scanned.
- 972 repository-relative link candidates checked; zero unresolved local links.
- Zero high-confidence credential-pattern findings.
- 24 public pages and four official-link destinations validated.
- Public development disclosures, owner-supplied official channel register and Metricool privacy redaction checks passed.

This supersedes the earlier Round824 baseline figures for current-main inventory counts. The scanner remains pattern-based and does not establish that all secrets or sensitive data are absent. Human semantic review of every historical document remains a continuing task.
