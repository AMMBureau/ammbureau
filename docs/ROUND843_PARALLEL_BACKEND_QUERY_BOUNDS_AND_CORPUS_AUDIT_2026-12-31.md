# Round843 — Parallel backend query responsiveness and corpus audit — 31 December 2026

## Merged remediations

Five independently reviewed pull requests extended backend query execution bounds across FMP, member profile, member safety and migration preflight paths.

| PR | Merge commit | Remediation |
|---|---|---|
| [#1142](https://github.com/AMMBureau/ammbureau/pull/1142) | `7141399a37b06eff24cb004a40383b1deb4e37ac` | 10-second server-side deadline for shadow finance journal idempotency, prior-reversal and original-journal lookups; fail closed if deadline/session adapter contract is unavailable. |
| [#1143](https://github.com/AMMBureau/ammbureau/pull/1143) | `40e94cd9e3b9a6a34f07569b8ac4617b1e043364` | 10-second tenant-scoped member profile lookup deadline; fail closed before profile/audit writes if unsupported. |
| [#1144](https://github.com/AMMBureau/ammbureau/pull/1144) | `7a91ad72457e9fb37548e4671d1ff11df2dfdd72` | 10-second active target-account and tenant-scoped block lookup deadlines; fail closed before block/audit writes if unsupported. |
| [#1145](https://github.com/AMMBureau/ammbureau/pull/1145) | `1205fb740b57af4744e3d65450502b22ba524391` | 10-second bilateral member-safety access-gate query deadline plus a one-record cap; require limit, maxTimeMS, projection and lean support. |
| [#1146](https://github.com/AMMBureau/ammbureau/pull/1146) | `f9a8954b3bda72663f732127187a5660a0370b56` | 10-second deadline for duplicate-group and invalid-identity active-request index preflight aggregations; fail closed if aggregation cursor cannot enforce maxTimeMS. |

All five PRs passed their exact-head required checks before merge. Evidence:
- FMP PR #1142: policy [52910239662](https://github.com/AMMBureau/ammbureau/actions/runs/52910239662), frontend [52910239652](https://github.com/AMMBureau/ammbureau/actions/runs/52910239652), recovery/tenant privacy [52910239625](https://github.com/AMMBureau/ammbureau/actions/runs/52910239625).
- Member profile PR #1143: mutation security [52910246376](https://github.com/AMMBureau/ammbureau/actions/runs/52910246376), frontend [52910246312](https://github.com/AMMBureau/ammbureau/actions/runs/52910246312), recovery/tenant privacy [52910246344](https://github.com/AMMBureau/ammbureau/actions/runs/52910246344).
- Member block PR #1144: block policy [52910269723](https://github.com/AMMBureau/ammbureau/actions/runs/52910269723), frontend [52910269727](https://github.com/AMMBureau/ammbureau/actions/runs/52910269727), recovery/tenant privacy [52910269722](https://github.com/AMMBureau/ammbureau/actions/runs/52910269722).
- Member access gate PR #1145: frontend [52910675683](https://github.com/AMMBureau/ammbureau/actions/runs/52910675683), recovery/tenant privacy [52910675702](https://github.com/AMMBureau/ammbureau/actions/runs/52910675702).
- Active-request preflight PR #1146: tenant query safety [52910851265](https://github.com/AMMBureau/ammbureau/actions/runs/52910851265), frontend [52910851315](https://github.com/AMMBureau/ammbureau/actions/runs/52910851315), recovery/tenant privacy [52910851305](https://github.com/AMMBureau/ammbureau/actions/runs/52910851305).

These are operation-specific server-side query deadlines and cardinality bounds. They do not bound connection selection, network latency, external service calls, authorization callbacks, complete transaction duration, index creation or the total HTTP request. No live-money FMP posting or erasure executor is enabled by these changes.

## Source responsiveness review

A static pass inspected 79 non-test `server/*.mjs` implementation modules for MongoDB query/aggregation call sites. It identified unbounded hot-path member-block access reads and unbounded active-request index preflight aggregations, now remediated by PRs #1145 and #1146. Other candidate patterns were checked against their complete query chains; e.g. the data-rights legal-hold query already has an execution deadline and result cap, while document-level `deleteOne({session})` is not an unbounded collection search.

This was a static source-pattern review of those server modules, not dynamic tracing of every route, every database adapter, integrations, or deployed runtime. Continue expanding call-site and adapter coverage; do not infer a universal backend SLA.

## Documentation corpus validation

The Round842 report was validated on exact PR head `ec6da2a9c726a9432779ed78ec1717bfe6b112bc` by documentation workflow [52909481947](https://github.com/AMMBureau/ammbureau/actions/runs/52909481947), job [163803193847](https://github.com/AMMBureau/ammbureau/actions/runs/52909481947/job/163803193847). It reported:
- 734 text files scanned.
- 708 eligible documentation files and 708/708 catalogue entries.
- 1,012 local links checked; zero unresolved.
- Zero high-confidence secret-pattern findings.
- 24 public pages and four official destinations validated.
- Owner-supplied public-channel register and Metricool privacy redaction validated.

This is automated catalogue, link and pattern validation. It does not constitute a line-by-line semantic/legal review of every historical document, prove absence of all secrets or personal data, or establish that missing historical source archives have been recovered. Continue indexed semantic review and explicit supersession/contradiction tracking.

## Frontend responsive acceptance

The current frontend includes source-level contracts for 320px layout, horizontal overflow containment, safe-area insets, 44px mobile interaction targets, tablet/mobile gutter cascades, reduced motion, keyboard drawer focus/escape/restoration and background-scroll locking. Frontend build and test suites passed on the exact heads of the five PRs above.

These checks do not constitute browser-rendered visual regression or physical iOS/Android device acceptance. Still outstanding: real viewport matrix (320/360/390px, tablet, desktop), landscape/notched devices, 200% zoom/reflow, touch testing, screen-reader/keyboard journeys and complete authenticated user flows. The frontend remains a preview shell with live member/chapter/API integrations outstanding.

## Governance and release boundary

Main branch protection remains disabled (`protected=false`); administrator-only P0 [#1](https://github.com/AMMBureau/ammbureau/issues/1) remains open. All 97 original security requirements remain **UNVERIFIED — NOT ACCEPTED** until individually mapped to source provenance, reproducible tests and runtime/acceptance evidence. Complete authenticated backend bootstrap/routes/workers, live database/worker acceptance, privacy export/erasure execution, MAC/MAD vault/deployment operations, live FMP accounting/payouts, Developer Platform/WooCommerce integration and historical recovery lineage remain open. Production remains **NO-GO**.
