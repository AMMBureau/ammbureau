# Round866 — finance query optimisation, whole-corpus inventory and parallel engineering checkpoint

**Date:** 2 January 2027  
**Canonical base:** `f6d1f45400330fcfc3fbe94d918dd393b29b94aa`  
**Previous base:** `eee612a56babfbdeed6799ea3478030c700e5dc3`  
**Code change:** [PR #1194](https://github.com/AMMBureau/ammbureau/pull/1194)  
**Status:** merged; exact-head and post-merge CI passed; production remains **NO-GO**.

## 1. Merged backend responsiveness increment

PR #1194 narrows the tenant-scoped shadow finance journal idempotency replay lookup in `server/financeJournalRecordingService.mjs`.

- Retains the exact tenant and idempotency-key predicate.
- Projects only `tenantId`, `idempotencyKey`, `payloadHash` and `journalId`, the fields consumed by replay/conflict handling.
- Retains the 10-second `maxTimeMS` deadline and binds the active transaction session.
- Uses Mongoose `lean()` for this read-only replay lookup.
- Fails closed if the query adapter lacks projection, deadline, session or lean support.
- Extends the service test to assert the exact projection, query deadline, session and lean path, plus missing-capability rejection.
- Adds the service test to the tenant-query safety workflow for pull requests and pushes to main.

**Exact PR-head workflows:** frontend build/tests run 53263278847; tenant-query safety run 53263278845; FMP policy run 53263278957; recovery governance run 53263278861. All passed.

**Post-merge main workflows:** frontend build/tests run 53263323465; tenant-query safety run 53263323488; FMP policy run 53263323497; recovery governance run 53263323448. All passed.

**Merge commit:** `f6d1f45400330fcfc3fbe94d918dd393b29b94aa`.

This is a query-payload and Mongoose-hydration reduction for one read path. No end-to-end latency, throughput, p50/p95/p99, replica-set concurrency or production load improvement is claimed. Shadow journal mode remains non-payable: this does not enable live posting, payment or payout instructions.

## 2. Whole-corpus documentation inventory and integrity boundary

A fresh recursive `main` tree inventory at the merge commit contains **754 files under `docs/`**:
- 713 Markdown files
- 26 HTML files
- 12 JSON files
- 2 CSV files
- 1 patch file

The preceding Round865 documentation-integrity scan recorded **728/728 catalogue entries**, **1,038 local links checked**, **zero unresolved local links** and **zero secret-pattern findings**. After Round866's catalogue and README corrections, the Round866 PR-head scan covered **755 text files**, validated **729/729 catalogue entries**, checked **1,040 local links**, found **zero unresolved local links** and **zero secret-pattern findings**. It also validated 24 public pages and four official-link destinations. Those are automated inventory, link and pattern-scan results; they are not proof that every statement in every historical report is factually current, legally correct, or semantically consistent.

The Round865 documentation-library opening section contained stale metrics (753 files / 727 catalogue entries). This closeout corrects that entry to the Round865 scan's recorded 754 files / 728 catalogue entries / 1,038 links.

## 3. Focused cross-document semantic reconciliation

The following high-impact current documents were cross-checked against the live source inventory and one another:

1. `AMMB_GLOBAL_ECOSYSTEM_RESEARCH_AND_IMPLEMENTATION_REGISTER.md`
2. `AMMB_FIVE_COMPONENT_IMPLEMENTATION_GAP_AUDIT_2027-01-01.md`
3. `AMMB_CONTRIBUTION_RETURN_WALLET_COMPONENTS_DETAILED_SPEC_2026-12-30.md`
4. `AMMB_ECOSYSTEM_TERMS_AND_POLICIES_MASTER_FRAMEWORK_2026-12-30.md`
5. `ROUND865_RESPONSIVE_AND_ACC_POSTMERGE_ACCEPTANCE_2027-01-02.md`

The current source and the FMP gap audit agree on the material status boundaries:
- CP has catalogue and tenant-scoped version-recording foundations; complete approval, publication and acceptance remain incomplete.
- ACC has intake and append-only reconciliation decision foundations; production evidence verification, authenticated API/UI integration, provider verification and live acceptance remain incomplete.
- AROC has agreement lifecycle foundations; agreement-backed entitlement evaluation is not complete.
- AROCC remains synthetic/shadow calculation only; no payable instruction or live entitlement is enabled.
- ADW has release-readiness policy foundations only; no verified wallet registry, custody/provider execution, settlement finality or live payout path is established.

The global register correctly distinguishes source/policy foundations from operational product acceptance. The component specification correctly requires evidence, executed terms, jurisdiction decisions, exact money arithmetic, idempotency, settlement proof and fail-closed exception handling. No document review authorises financial activation or supersedes legal/accounting/provider/custody approval.

## 4. Live repository and product boundary

The current repository contains a React 19/Vite frontend preview workspace, server-side policy/model/service foundations, integration workspaces and extensive CI. The user-facing React shell still explicitly marks member/chapter services as disconnected previews. Passing frontend build and source-contract tests does not establish real browser geometry, authenticated journeys, live API integration or physical-device acceptance.

The backend contains substantial tenant, privacy, audit/outbox, lifecycle, FMP, Developer Platform and MAC/MAD foundations. The repository still does not establish a complete authenticated server bootstrap and route/worker composition or live MongoDB/provider operation across the ecosystem. A frontend package workspace build is not a full root monorepo production build.

## 5. Parallel programme — active workstreams

Continue concurrently, with each workstream retaining its own acceptance evidence:

- **Frontend and accessibility:** browser E2E at 320/360/390/430 CSS px, tablet, short landscape, safe-area/notch, keyboard/focus, zoom/reflow, screen-reader and real API journeys; complete authentication, profile, discovery, introductions, Wali/family, verification, reports, moderation, chapters, events, services and messaging/media.
- **Backend responsiveness:** continue tenant-safe projections/lean reads and bounded query audits; add live MongoDB replica-set/concurrency tests, route and worker deadlines/cancellation, queue and connection-pool telemetry, failure injection, and reproducible p50/p95/p99 benchmarks.
- **CP/ACC/AROC/AROCC/ADW:** connect the package, contribution, agreement, entitlement, calculation, payable-instruction and settlement lifecycles. Keep live funds, entitlements, ledger posting and payouts disabled until all evidence, legal, provider, custody and operational gates pass.
- **Developer Platform and commerce:** authenticated application lifecycle, OAuth/PKCE/token revocation, API catalogue/SDKs, webhook delivery/replay, WordPress and WooCommerce end-to-end integration and supported-version acceptance.
- **MAC/MAD and infrastructure:** provider-independent deployment plans, verified vault/provisioning path, environment synchronisation, release/rollback, demo-data visibility and complete cleanup.
- **Security, privacy and jurisdiction:** full audit/outbox adoption, cross-border egress enforcement, data export/erasure execution, legal holds, backup propagation, tenant authorization and policy-engine enforcement.
- **Agent and channels:** shared agent runtime, tenant-isolated knowledge, secure Telegram provisioning, webhook replay/rotation/revocation and least-privilege moderation.
- **Recovery and governance:** complete 97-requirement evidence crosswalk; resolve missing historical payloads and Round20/Round23/Iteration16 lineage conflicts; protect main with required checks and review rules.
- **Documentation:** keep the repository index and portal synchronized; continue automated whole-corpus link/secret-pattern checks and staged semantic reviews of architecture, security, finance, legal, operational and public documents.

## 6. Open release gates and non-claims

- Browser/device E2E and real authenticated product journeys remain open.
- Backend replica-set, provider sandbox, concurrency, load and production telemetry evidence remain open.
- Full root/server dependency graph, bootstrap, routes and workers are not certified as a reproducible integrated production build.
- The 97 original security requirements are not all independently accepted.
- Historical source lineage and artifact recovery gaps remain tracked.
- Repository main branch protection/ruleset configuration remains an administrator-level open item.
- Jurisdictional legal/tax, accounting, payment-provider and wallet-custody approvals remain required.
- No live contributions, return entitlements, ledger postings, payable instructions or payouts are enabled by this PR.

**Release decision: Production NO-GO.** This report records a merged, CI-verified query-path optimisation and a documentation inventory/semantic checkpoint. It does not declare the AMMB ecosystem complete or operational.
