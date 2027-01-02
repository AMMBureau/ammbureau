# Round889 — FMP agreement lifecycle caller cancellation

Date: 2 January 2027

## 1. Canonical source change

- **PR:** [#1256](https://github.com/AMMBureau/ammbureau/pull/1256)
- **Merge commit:** `a6f97bc6028ecc158a372d02503043c1645cce60`
- **Previous canonical base:** `cb48483144c2579efbdaa9eab63a592b14a33dcd`
- **Scope:** `server/fmpAgreementLifecycleService.mjs` and its focused tests.

The tenant-scoped FMP agreement lifecycle transition now accepts an optional native caller AbortSignal. It rejects malformed and pre-aborted signals before opening a database session, propagates caller cancellation to the authorization/governance/signature/evidence/activation verifier signal, and checks cancellation after each awaited verifier, after the bounded tenant-scoped agreement lookup, and after compare-and-set. If cancellation is observed during compare-and-set, the transaction aborts and no audit-success write follows.

The existing 10-second query bound, verifier deadline (10-second default, 30-second maximum), optimistic version compare-and-set, tenant scope check, append-only audit and transaction rollback behavior remain.

## 2. Regression and CI evidence

Five new cases cover:
1. Pre-aborted request rejected before session acquisition.
2. Malformed caller signal rejected before session acquisition.
3. Caller cancellation during authorization aborts the verifier and prevents agreement loading.
4. Caller cancellation after agreement lookup prevents compare-and-set.
5. Caller cancellation during compare-and-set rolls back agreement state and skips audit success.

The exact-head FMP policy suite passed **141/141**. Frontend build, tenant isolation/privacy, recovery documentation invariants and Round118/Round123 recovery artifact checks passed. All five canonical-main post-merge checks passed on `a6f97bc6028ecc158a372d02503043c1645cce60`.

## 3. Cancellation and runtime boundary

This is cooperative cancellation at service boundaries. The in-flight MongoDB lookup is still bounded by `maxTimeMS(10_000)`; caller cancellation is observed after it returns, not forcibly injected into the driver command. A non-cooperative verifier may continue its own read-only work after the caller is rejected; injected verifiers must not perform mutations. This does not establish a full ingress-to-response deadline, guaranteed in-flight commit cancellation, live replica-set acceptance, or measured p50/p95/p99 latency.

The service remains an injected lifecycle foundation, not a mounted production agreement API. It does not sign agreements, provide legal approval, accept contributions, post accounting entries, create entitlements or initiate payouts.

## 4. Round888 documentation corpus baseline

Round888 PR-head run [53333046715](https://github.com/AMMBureau/ammbureau/actions/runs/53333046715) and canonical-main post-merge run [53333138907](https://github.com/AMMBureau/ammbureau/actions/runs/53333138907) passed: 774 text files scanned; 748/748 eligible files and unique catalogue paths; 1,106 local links checked; zero unresolved links; zero high-confidence credential-pattern findings; 24 public pages and four official destinations validated.

The later canonical-main documentation scan after Round888 report reconciliation also passed as run [53333540422](https://github.com/AMMBureau/ammbureau/actions/runs/53333540422) with the same metrics. These automated checks do not replace a human semantic, factual, legal, privacy or security review of every historical document, archive member or public claim.

## 5. Parallel programme and release boundary

Continue concurrent delivery across frontend authenticated journeys/responsiveness/accessibility/localization, backend request deadlines and measured performance, CP/ACC/AROC/AROCC/ADW, MAC/MAD, Developer Platform, WordPress/WooCommerce, privacy and cross-border controls, agent/Telegram, historical recovery, and security acceptance.

Agreement governance, signature evidence and activation verifiers are not legal counsel or a substitute for jurisdiction-specific approval. CP publication, ACC verified receipts/reconciliation, AROC entitlements, AROCC payable instructions and ADW wallet settlement remain incomplete. No real funds, returns or payouts are enabled.

All 97 security requirements remain **UNVERIFIED — NOT ACCEPTED**. Main branch protection remains disabled and requires repository-administrator action. The frontend remains a preview shell pending complete authenticated journeys and browser/device acceptance. Backend policy/service tests do not establish a complete authenticated production runtime.

**Production remains NO-GO.**
