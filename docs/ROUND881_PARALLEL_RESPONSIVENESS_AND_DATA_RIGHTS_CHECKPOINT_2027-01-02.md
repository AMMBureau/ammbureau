# Round881 — parallel responsiveness and data-rights cancellation checkpoint

**Date:** 2 January 2027  
**Canonical repository:** https://github.com/AMMBureau/ammbureau  
**Canonical main at the PR #1236 implementation checkpoint:** `423f918e6220e09c6a270e54762ce3d0ae5d316c`. PRs #1237 and #1238 subsequently merged the Round881 documentation and corpus-evidence reconciliation; the later canonical-main commit is `bcd214dc1e109df5c40c3a15552f46cf511f10e6`.

## 1. Backend responsiveness — data-rights transition cancellation

PR [#1235](https://github.com/AMMBureau/ammbureau/pull/1235) merged as `6be16a19d4f63d2c1972c979b8f131df5ffdea51`.

Changes in `server/dataRightsRequestService.mjs`:
- Pass the caller's optional native AbortSignal into the injected `authorizeDataRightsActor` dependency.
- Recheck cancellation immediately after the bounded tenant-scoped request read and after authorization.
- Recheck before and after request persistence so cancellation does not continue to notification-outbox insertion.
- Preserve the existing transaction boundary, audit/outbox atomicity, and backward compatibility when no signal is supplied.

Regression coverage was added for cancellation during request loading and authorization, including signal propagation and assertions that request persistence, outbox insertion and audit persistence do not proceed after those cancellation checkpoints.

**Exact PR-head checks passed:** tenant query safety (53304989436); audit integrity and data-rights policy tests (53304989388); frontend build/tests (53304989387); recovery governance (53304989486, all three jobs).

**Canonical-main post-merge checks passed:** audit/data-rights (53305081997); frontend build/tests (53305082007); recovery governance (53305082060); tenant query safety (53305082092).

**Limitations:** cancellation is cooperative. A non-cooperative authorization adapter or database command may continue until it returns or its own database timeout expires. This does not implement full ingress-to-response deadlines, does not forcibly interrupt MongoDB commands, and does not resolve uncertain transaction commit outcomes. It does not create authenticated HTTP routes or an export/erasure executor.

## 2. Frontend responsiveness — short landscape viewport fallback

PR [#1236](https://github.com/AMMBureau/ammbureau/pull/1236) merged as `423f918e6220e09c6a270e54762ce3d0ae5d316c`.

Changes:
- Added a `45vh` fallback for the expanded country/territory list on short landscape viewports in browsers without dynamic viewport-unit support.
- Preserved independent scrolling and scroll containment for the expanded list.
- Feature-enhanced to `45dvh` when dynamic viewport units are supported.
- Added source-contract regression tests for both fallback and enhancement.

**Exact PR-head checks passed:** frontend navigation tests (53305214500), recovery governance (53305214497), frontend build/tests (53305214505).

**Canonical-main post-merge checks passed:** frontend build/tests (53305302724) and recovery governance (53305302762).

**Limitations:** this is a targeted CSS compatibility correction. It is not physical-device/browser-matrix acceptance, authenticated journey acceptance, WCAG 2.2 AA audit, screen-reader/keyboard/zoom/reflow acceptance, localization/RTL acceptance, or a full responsive frontend certification.

## 3. Documentation and ecosystem scan

The latest completed whole-corpus automated scan before this report was Round880:
- 767 documentation files scanned.
- 741/741 catalogue entries validated.
- 1,085 local links checked; zero unresolved.
- Zero high-confidence secret-pattern findings.
- 24 public pages and four official destinations validated.
- Recovery governance passed.

Round881 exact-head documentation-integrity run [53305623954](https://github.com/AMMBureau/ammbureau/actions/runs/53305623954) passed, followed by canonical-main run [53305847911](https://github.com/AMMBureau/ammbureau/actions/runs/53305847911). Both validated 768 documentation files, 742/742 catalogue entries, 1,089 local links, zero unresolved links, zero high-confidence secret-pattern findings, 24 public pages and four official destinations. Exact-head recovery governance run [53305623983](https://github.com/AMMBureau/ammbureau/actions/runs/53305623983) and canonical-main run [53305847920](https://github.com/AMMBureau/ammbureau/actions/runs/53305847920) also passed. This is automated integrity evidence, not a human semantic, factual, legal, privacy or security review.

Automated catalogue, local-link, secret-pattern and public-destination checks do not constitute a human semantic, factual, legal, privacy or security review of every document and historical archive. Human review and historical member-level SHA-256/source-payload reconciliation remain open.

## 4. Parallel engineering programme — open

Continue parallel work, with status kept explicit:

1. **Frontend and recovery:** recover/reconcile Round20, Round23, Iteration16 and later source/patch lineage; integrate the complete authenticated product journeys; connect server-authoritative identity, tenant, chapter, consent and permissions; finish responsive device/browser, accessibility, localization/RTL and E2E acceptance.
2. **Backend responsiveness:** complete safe request deadlines across ingress, body reads, authentication, tenant context, pool acquisition, queries, writes, transaction retries/commit, serialization, workers and shutdown; add cancellation-aware adapter contracts, replica-set/failover/concurrency tests and p50/p95/p99/load measurements. Do not race/abandon a live transaction callback in a way that permits concurrent session cleanup.
3. **Audit integrity:** recover full mutation-route composition; atomically persist critical mutation and audit/outbox intent; test fail-closed behavior, worker crash, duplicate delivery, commit uncertainty and tenant isolation.
4. **Privacy/data rights:** authenticated actor derivation, independent reviewer authorization, legal holds, durable evidence, export/erasure execution, retention, backup propagation and jurisdiction controls.
5. **FMP:** CP approval/publication, ACC verified intake/reconciliation, AROC agreement-backed entitlement, AROCC exact calculations/payable instructions and ADW beneficiary/custody/queue/settlement. Live funds and payouts remain disabled pending legal, provider, accounting, compliance, security and operational gates.
6. **MAC/MAD:** write-only vault provisioning, rotation/revocation/audit, provider adapters, environment synchronization, release rollback and full demo-data lifecycle.
7. **Developer Platform:** OAuth lifecycle, app approval, sandbox, webhook delivery/replay/rotation, monitoring and rate limits.
8. **WordPress/WooCommerce:** runtime compatibility, packaging, multisite, API identity/tenant boundaries, consent, audit, webhook and distribution acceptance.
9. **Agent/Telegram:** governed permissions, approvals, budgets, webhook authentication/replay/rotation/revocation and vault provisioning.
10. **Recovery and security governance:** exact source archive/patch replay for unresolved Round30, Round68, Round72–76 and Round129–131 lineage; map all 97 requirements to source, tests, runtime and independent acceptance; protect `main`.

## 5. Release truth

**Implemented and merged in this round:** data-rights caller-cancellation checkpoints; short-landscape country-list viewport fallback.

**Still partial or unverified:** full authenticated frontend; end-to-end backend deadlines and measured responsiveness; complete server bootstrap/routes/workers; full privacy workflows; audit/outbox runtime acceptance; FMP/MAC/MAD/Developer Platform/WordPress-WooCommerce/agent/Telegram operation; complete historical recovery; human semantic/legal/privacy review; all 97 security requirements.

`main` branch protection remains disabled. **Production remains NO-GO.** No production deployment, live financial acceptance/payout, destructive demo cleanup or privacy-erasure execution is authorized by these source-level tests.
