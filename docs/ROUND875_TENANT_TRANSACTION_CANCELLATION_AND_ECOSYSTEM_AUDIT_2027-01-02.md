# Round875 — tenant-transaction cancellation and parallel ecosystem checkpoint — 2 January 2027

**Canonical `main` after the ACC intake follow-up:** `e711d2497910552dfc4150bb5762e0d2439ccdf0`  
**Application changes:** PR [#1221](https://github.com/AMMBureau/ammbureau/pull/1221) and PR [#1223](https://github.com/AMMBureau/ammbureau/pull/1223), both merged.  
**PR #1221 merge:** `621e6357a3c6dce847dd1df2f767c6505c663c91`.  
**PR #1223 merge:** `e711d2497910552dfc4150bb5762e0d2439ccdf0`.

## 1. Verified backend change

PR #1221 extends `server/tenantMutationTransaction.mjs` with optional caller AbortSignal propagation. It rejects pre-aborted requests before session creation; passes the signal to the domain callback; and checks cancellation after awaited domain mutation, audit persistence and each configured outbox persistence operation. The ACC reconciliation recorder passes its request signal into the shared transaction helper.

The purpose is to ensure cancellation observed while a domain/audit/outbox operation is pending causes the transaction callback to reject rather than proceed toward commit. Both ACC reconciliation and ACC intake now pass their caller signal to the shared transaction helper. In ACC reconciliation, cancellation during decision save or audit persistence triggers rollback in the regression harness; in ACC intake, cancellation during intake save rolls back the record before audit.

Regression coverage added:
- cancellation during the ACC reconciliation decision save;
- cancellation during ACC audit persistence;
- cancellation after a generic tenant domain mutation, before audit persistence;
- pre-aborted caller rejection before a database session is opened.

The tenant-query-safety workflow was extended to execute `server/tenantMutationTransaction.test.mjs`, which had not previously been included in that workflow.

## 2. CI evidence

Exact PR-head checks passed:
- [Tenant query safety — 53283152686](https://github.com/AMMBureau/ammbureau/actions/runs/53283152686): **355 passed, 0 failed**; includes the new transaction and ACC cancellation tests.
- [Frontend build and tests — 53283152696](https://github.com/AMMBureau/ammbureau/actions/runs/53283152696): passed.
- [Recovery governance — 53283152662](https://github.com/AMMBureau/ammbureau/actions/runs/53283152662): passed.
- [FMP policy tests — 53283152647](https://github.com/AMMBureau/ammbureau/actions/runs/53283152647): passed.
- [Audit integrity and data-rights policy — 53283152655](https://github.com/AMMBureau/ammbureau/actions/runs/53283152655): passed.
- MAC secret-injection, Developer application, WooCommerce webhook, provider webhook, MAD cleanup, cross-border transfer, member-block and notification outbox workflows also passed on the PR head.

Canonical-main post-merge checks passed:
- [Tenant query safety — 53283243836](https://github.com/AMMBureau/ammbureau/actions/runs/53283243836).
- [Frontend build and tests — 53283243814](https://github.com/AMMBureau/ammbureau/actions/runs/53283243814).
- [Recovery governance — 53283243796](https://github.com/AMMBureau/ammbureau/actions/runs/53283243796).
- [FMP policy tests — 53283243803](https://github.com/AMMBureau/ammbureau/actions/runs/53283243803).
- [Audit integrity and data-rights policy — 53283243956](https://github.com/AMMBureau/ammbureau/actions/runs/53283243956).
- [WooCommerce webhook security — 53283243825](https://github.com/AMMBureau/ammbureau/actions/runs/53283243825), [provider webhook inbox — 53283243837](https://github.com/AMMBureau/ammbureau/actions/runs/53283243837), [MAD cleanup — 53283243862](https://github.com/AMMBureau/ammbureau/actions/runs/53283243862), [Developer application — 53283243881](https://github.com/AMMBureau/ammbureau/actions/runs/53283243881), and [cross-border transfer — 53283243922](https://github.com/AMMBureau/ammbureau/actions/runs/53283243922) passed.

## 3. Cancellation boundary and remaining backend responsiveness work

This is cooperative cancellation inside the tenant transaction callback. It does **not** forcibly terminate a MongoDB command that ignores cancellation. A cancellation racing with an in-flight transaction commit can still require driver-level uncertain-commit reconciliation. The shared helper's existing `maxCommitTimeMS` bounds the server-side commit command, not the complete transaction callback or all driver retry/reconciliation work.

Still outstanding:
- end-to-end request deadline from HTTP ingress through body reads, authentication, tenant context, database pool acquisition, queries, writes, transaction retries/commit and response serialization;
- explicit operation-level cancellation for every database/provider adapter, plus safe handling for operations that cannot be interrupted;
- bounded session acquisition, session cleanup and worker shutdown;
- MongoDB replica-set, transaction conflict, failover, pool saturation, slow query/write, cancellation and uncertain-commit failure-injection tests;
- measured p50/p95/p99 latency, queue depth, timeout and saturation behavior;
- authenticated route composition and deployed runtime verification.

No live contribution intake, funds acceptance, receipt, entitlement, ledger posting or payout is enabled by this change.

## 4. Documentation and ecosystem audit checkpoint

The current recursive repository inventory before adding this report is **1,242 tree entries / 1,205 files**: 762 documentation files, 88 frontend files, 218 server files and 24 integration files. The preceding Round874 whole-corpus integrity scan validated 736/736 searchable catalogue entries, scanned 762 documentation files and checked 1,064 local links with zero unresolved links and zero high-confidence credential-pattern findings; it validated 24 public pages and four official destinations. Round875 exact-head [documentation-integrity CI](https://github.com/AMMBureau/ammbureau/actions/runs/53283608820) passed: 737/737 catalogue entries match eligible files; 763 documentation files scanned; 1,069 local links checked; zero unresolved links; zero high-confidence credential-pattern findings; 24 public pages and four official destinations validated. Exact-head [recovery governance](https://github.com/AMMBureau/ammbureau/actions/runs/53283608814) also passed.

Focused semantic reconciliation in this checkpoint covered:
- the Round874 report and its stale canonical-main pointers in root README, implementation status and global ecosystem register;
- shared tenant transaction callback/commit boundary versus the ACC verifier's previous cancellation boundary;
- the tenant-query-safety workflow's actual test command and omission of the shared transaction helper test;
- the 97-requirement security acceptance boundary and the current FMP component maturity statements;
- frontend preview-shell versus authenticated product status and the distinction between CI contract tests and device/browser/runtime acceptance.

This is a focused semantic batch, not a claim that every historical document, archive member, legal statement or privacy statement has received a full human review. Continue the no-omission semantic review in indexed batches with contradictory claims logged and reconciled against source, test, runtime and release evidence.

## 5. Parallel programme status

Continue in parallel:
- frontend candidate recovery, authenticated API integration, mobile/tablet/desktop behavior, accessibility, localization/RTL and real browser journeys;
- backend deadlines/cancellation, runtime composition, authorization, tenant isolation, transactional audit/outbox, database load/failure testing;
- FMP CP/ACC/AROC/AROCC/ADW lifecycle and provider/jurisdiction/settlement gates;
- MAC/MAD vault, adapters, environment synchronization, deployment/release controls and demo-data lifecycle;
- Developer Platform OAuth, application review, webhook security, replay handling and observability;
- WordPress/WooCommerce packaging, tenant-safe APIs, webhook and multisite acceptance;
- privacy export/erasure, retention, legal holds, cross-border transfer enforcement and audit;
- agent runtime governance, Telegram provisioning/webhook security and credential rotation;
- historical source/archive recovery and provenance verification;
- indexed semantic documentation review.

## 6. Release status

- All 97 security requirements remain **UNVERIFIED — NOT ACCEPTED**.
- The frontend remains a preview shell, not a fully authenticated operational product.
- The backend remains selected foundations and services, not a verified complete authenticated production runtime.
- Main branch protection remains disabled.
- FMP real contribution acceptance, payable entitlement, live ledger posting and payouts remain disabled/unverified.
- **Production remains NO-GO.**

---


### ACC intake cancellation follow-up — PR #1223

PR #1223 adds optional AbortSignal support to `recordFmpContributionIntake`, validates the signal, passes it to the shared tenant transaction helper and tests cancellation during intake save, pre-aborted requests and invalid signal values. Exact-head tenant-query-safety and FMP policy tests passed; frontend and recovery checks passed. All four canonical-main post-merge checks passed. This does not enable contribution acceptance or any downstream financial side effect.
