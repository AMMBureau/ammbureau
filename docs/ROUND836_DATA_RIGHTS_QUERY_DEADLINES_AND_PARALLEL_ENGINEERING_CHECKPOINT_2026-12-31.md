# Round836 — data-rights query deadlines and parallel engineering checkpoint — 31 December 2026

## Change merged

PR [#1130](https://github.com/AMMBureau/ammbureau/pull/1130) merged to `main` as `5b55c5438d7232dd39239297c4297a847e63fdbd`.

The following tenant-scoped MongoDB operations now enforce a 10-second server-side execution limit:

- Data-rights request review: request lookup.
- Erasure preview: approved request lookup.
- Erasure preview: active legal-hold lookup.

The injected query adapters fail closed when `maxTimeMS` or the expected session chaining contract is unavailable. Regression tests assert 10,000 ms for each operation.

## Exact-head verification

All required PR-head checks passed for `8a76acf0b126ef6dfd939995830f0c594ed949e1`:

- Audit integrity and data-rights policy: [run 52906422718](https://github.com/AMMBureau/ammbureau/actions/runs/52906422718).
- Frontend build and tests: [run 52906422719](https://github.com/AMMBureau/ammbureau/actions/runs/52906422719).
- Recovery governance, tenant isolation/privacy and recovery artifact integrity: [run 52906422742](https://github.com/AMMBureau/ammbureau/actions/runs/52906422742).

Canonical-main post-merge runs were triggered at merge and must be checked to completion separately.

## Scope and safety boundaries

These are server-side MongoDB query execution limits only. They do not bound connection selection, network latency, external inventory/authorization callbacks or total transaction duration. They do not constitute a universal backend responsiveness guarantee.

Erasure remains preview-only. No export, deletion, anonymization, retention executor, or live data-rights route is activated by this change.

## Parallel engineering programme

Continue independent workstreams in parallel:

1. Frontend: responsive shell and component behavior, authenticated journeys, keyboard/touch/accessibility, localization and physical browser/device acceptance.
2. Backend: authenticated application bootstrap, route composition, global authorization, deployed workers, tenant-isolation runtime evidence and bounded database operations across remaining services.
3. Privacy and audit: export/erasure execution design, retention controls, legal-hold enforcement, evidence mapping and jurisdictional validation.
4. FMP: connected CRM, packages, agreements, funding, ledger, ROI, payouts, compliance, reporting and governance. Shadow/synthetic-only boundary remains.
5. MAC/MAD: vault contract, provider adapters, deployment/release controls, secret rotation, audit and demo-data lifecycle.
6. Developer Platform and WooCommerce: tenant-safe identity, consent, API permissions, webhooks, integration lifecycle and operational tests.
7. Recovery and documentation: source archive recovery, Round20/Round23/Iteration16 reconciliation, catalogue integrity, local links, secret-pattern checks, public-channel checks and semantic review.

## Repository and release blockers

- Main branch protection remains disabled (`protected=false`); administrator-only P0 issue [#1](https://github.com/AMMBureau/ammbureau/issues/1) remains open.
- All 97 security requirements remain **UNVERIFIED — NOT ACCEPTED**.
- Historical recovery payloads and complete lineage remain outstanding.
- Physical-device acceptance and complete authenticated frontend/backend runtime acceptance remain outstanding.
- Production remains **NO-GO**.

## Documentation audit interpretation

The last completed whole-corpus automated scan is Round835's 727 text-file scan and 701/701 catalogue reconciliation, with zero unresolved local links, zero high-confidence credential-pattern findings, and public-page/channel checks passed. The source change in PR #1130 did not modify documentation. A fresh current-main corpus scan is required after this Round836 documentation update.

Automated catalogue, link and pattern checks do not replace semantic review of every historical document, source archive, legal claim or recovery artifact. Record those reviews separately with file-level evidence; do not infer completion from an automated scan.
