# Round872 — ACC evidence-verifier responsiveness and post-merge checkpoint

**Date:** 2 January 2027  
**Canonical main inspected:** `0f409f26bb4b8f6c0df2119a315a7460fed774e6`  
**Scope:** ACC backend responsiveness, post-merge CI, repository inventory and continuing parallel programme.

## 1. Canonical source and repository inventory

PR #1213 merged the ACC evidence-verifier deadline change at `6f5ea4696f5db7b015edac08be9cca58da031768`. PR #1212 merged the Round871 current-main source-truth and documentation reconciliation at `0f409f26bb4b8f6c0df2119a315a7460fed774e6`.

A fresh non-truncated recursive tree at this main commit contains 1,239 entries: 759 files under `docs/`, 218 under `server/` and 88 under `frontend/`. The frontend remains a preview workspace with lifecycle/policy contracts and responsive regression coverage. Server sources include selected policy, model and transaction-backed service foundations, not a complete authenticated server bootstrap and production route/worker graph.

## 2. Backend responsiveness: ACC evidence verifier

Before PR #1213, `recordFmpContributionReconciliation` bounded its MongoDB reads with `maxTimeMS(10_000)` but awaited the injected statement-evidence verifier without a service-level deadline. A stalled trusted verifier could keep the tenant transaction open.

PR #1213:
- Adds a default 10-second evidence-verifier deadline.
- Allows optional server-side configuration from 1 to 30 seconds; invalid values fail before a transaction starts.
- Passes an AbortSignal to the evidence adapter.
- Fails closed with `FMP_ACC_EVIDENCE_VERIFIER_TIMEOUT`.
- On timeout, aborts the transaction before reconciliation-decision or audit persistence.
- Preserves compatibility for existing callers that omit the optional timeout configuration.
- Adds tests for adapter cancellation, transaction rollback and invalid timeout values.

### Verification

Exact PR-head checks passed:
- Tenant query safety: [run 53274687700](https://github.com/AMMBureau/ammbureau/actions/runs/53274687700).
- Frontend build/tests: [run 53274687688](https://github.com/AMMBureau/ammbureau/actions/runs/53274687688).
- Recovery governance: [run 53274687780](https://github.com/AMMBureau/ammbureau/actions/runs/53274687780).

Canonical-main post-merge checks passed for the ACC merge:
- Tenant query safety: [run 53274806053](https://github.com/AMMBureau/ammbureau/actions/runs/53274806053).
- Frontend build/tests: [run 53274805961](https://github.com/AMMBureau/ammbureau/actions/runs/53274805961).
- Recovery governance: [run 53274805940](https://github.com/AMMBureau/ammbureau/actions/runs/53274805940).

The evidence adapter must still honor AbortSignal and bound its own database/network operations. Promise-racing cannot forcibly terminate a non-cooperative dependency. This service change does not activate live funding, issue receipts, create entitlements, post ledger entries or initiate payouts.

## 3. Documentation and governance evidence

PR #1212 merged the Round871 semantic audit reconciliation. Its exact-head corpus scan reported:
- 759 text files scanned.
- 733/733 catalogue coverage.
- 1,050 repository-relative links checked; zero unresolved.
- Zero secret-pattern findings.
- 24 public pages and four official-link destinations validated.
- Owner-supplied public-channel register and Metricool privacy redaction validated.

The exact-head recovery governance workflow passed all three jobs. Canonical-main documentation integrity also passed after merge: [run 53274841268](https://github.com/AMMBureau/ammbureau/actions/runs/53274841268). Canonical-main recovery governance subsequently passed: [run 53274841358](https://github.com/AMMBureau/ammbureau/actions/runs/53274841358). The exact PR-head run also passed.

Automated scans establish catalogue/link/secret-pattern/public-destination integrity, not full semantic, legal or privacy review of every historical document and archive member. The Round871 semantic batch remains the latest documented human review batch; the wider corpus review continues.

## 4. FMP and release boundary

ACC now has tenant-scoped intake and reconciliation recording foundations with bounded evidence verification. It remains incomplete as a full contribution lifecycle: provider receipt verification, in-kind valuation, attribution, duplicate/reversal/refund/chargeback handling, exception queues, authenticated route integration, provider sandbox and replica-set acceptance remain outstanding.

CP remains a partial package catalogue/recording foundation; AROC has agreement lifecycle foundations but lacks the complete contribution-backed entitlement evaluator; AROCC remains synthetic/shadow-only; ADW remains readiness-policy-only. No live funding acceptance, ROI entitlement posting or payout is enabled.

All 97 original requirements remain UNVERIFIED — NOT ACCEPTED pending row-level source hashes, tests and acceptance evidence. Production remains NO-GO.

## 5. Parallel programme continuation

Continue these workstreams independently and in parallel:
1. Frontend recovery, authenticated API integration, real-browser/device geometry, accessibility, localization and complete product journeys.
2. Backend server composition, authenticated route/worker graph, cancellation/deadlines, tenant isolation, MongoDB replica-set/concurrency/pool saturation and latency measurements.
3. CP/ACC/AROC/AROCC/ADW lifecycle integration, with legal/provider/custody/security gates before any live funds or payout.
4. MAC/MAD secure provisioning, deployment adapters, environment sync, demo-data lifecycle and rollback.
5. Developer Platform OAuth/webhooks/app lifecycle and operational observability.
6. AMMB Connect/WordPress/WooCommerce compatibility, packaging, security and provider-backed acceptance.
7. Privacy export/erasure, independent review, retention, legal holds and cross-border transfer enforcement.
8. Autonomous agent runtime, governed memory/RAG/tools, budget controls and Telegram webhook security.
9. Historical archive recovery, SHA-256 verification, exact patch replay and the 97-row traceability crosswalk.
10. Full documentation semantic/legal/privacy review and supersession mapping.

**Production remains NO-GO** until applicable security, privacy, tenancy, browser/device, database, provider, legal, monitoring, backup and rollback gates pass with reproducible evidence.
