# Round890 — shadow finance journal verifier deadlines and caller cancellation

Date: 2 January 2027

## 1. Canonical source change

- **PR:** [#1259](https://github.com/AMMBureau/ammbureau/pull/1259)
- **Merge commit:** `c3df31ee02d2079cb6302c9e16a05e22a67b981a`
- **Previous canonical base:** `e4d1b36673e20a90494f69424dfc05349c3092d8`
- **Scope:** `server/financeJournalRecordingService.mjs` and its focused tests.

The shadow finance journal recorder now accepts an optional native caller AbortSignal and rejects malformed/pre-aborted signals before session acquisition. Authorization and accounting-period verifiers now have bounded deadlines (10-second default, 30-second maximum), receive a cancellable verifier signal, and stop later work when caller cancellation or the verifier deadline is observed. Cancellation is checked before and after each verifier, after the bounded tenant-scoped idempotency lookup, and after journal creation. If cancellation occurs after creation, the transaction rolls back the shadow record and does not append audit-success state.

The existing exact balanced minor-unit journal validation, payload hash, tenant-scoped idempotency, 10-second bounded projected lean lookup, shadow-only mode and transactional audit remain.

## 2. Regression and CI evidence

New tests cover:
1. Pre-aborted request rejected before session acquisition.
2. Malformed caller signal rejected before session acquisition.
3. Caller cancellation during authorization prevents period and lookup work.
4. Caller cancellation after period verification prevents idempotency lookup.
5. Caller cancellation after idempotency lookup prevents journal creation.
6. Caller cancellation during journal creation rolls back the shadow record and skips audit.
7. Authorization and period verifiers time out and receive an aborted signal.
8. Invalid verifier deadlines rejected before session acquisition.

The exact-head FMP policy suite passed **149/149**. Tenant-query safety, frontend build, tenant isolation/privacy, recovery documentation invariants and Round118/Round123 recovery artifact integrity all passed. All six canonical-main post-merge checks passed on `c3df31ee02d2079cb6302c9e16a05e22a67b981a`.

## 3. Cancellation and financial boundary

This is cooperative cancellation at service boundaries. The in-flight MongoDB idempotency lookup remains bounded by `maxTimeMS(10_000)`; caller cancellation is observed after it returns, not forcibly injected into the driver command. A non-cooperative verifier may continue read-only work after the request is rejected and must not mutate state. This does not establish a full ingress-to-response deadline, guaranteed in-flight commit cancellation, live replica-set acceptance, or measured p50/p95/p99 latency.

The journal remains **shadow-only**. It does not create live postings, partner payable instructions, ROI entitlements, wallet transfers, or payouts. No real funds are enabled.

## 4. Documentation and release baseline

The latest completed Round889 canonical-main documentation scan passed: 775 text files; 749/749 eligible catalogue entries; 1,114 repository-relative links; zero unresolved links; zero high-confidence credential-pattern findings; 24 public pages and four official destinations validated. The Round890 report and catalogue updates trigger a new exact-head and canonical-main scan.

Automated catalogue, link and credential-pattern checks do not replace human semantic, factual, legal, privacy or security review of all historical documents and archive members. That review remains incomplete.

All 97 security requirements remain **UNVERIFIED — NOT ACCEPTED**. Main branch protection remains disabled and requires repository-administrator action. The frontend remains a preview/contracts shell pending complete authenticated journeys and browser/device acceptance. Backend policy/service checks do not establish a complete authenticated production runtime.

**Production remains NO-GO.**
