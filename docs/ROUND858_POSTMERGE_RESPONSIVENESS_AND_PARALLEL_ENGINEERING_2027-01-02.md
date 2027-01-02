# Round858 — post-merge frontend responsiveness and parallel engineering checkpoint

**Date:** 2 January 2027  
**Canonical base:** `6c1159442777e4e16de47df42f0d085a195452bf`  
**Scope:** exact-head CI closeout for frontend JSON preflight bounds; live-main and documentation-source reinspection; parallel backlog refinement.

## 1. Verified merge

PR [#1181](https://github.com/AMMBureau/ammbureau/pull/1181) was merged to `main` using squash commit `6c1159442777e4e16de47df42f0d085a195452bf`.

The change bounds synchronous browser-side JSON request preparation before network submission:
- maximum raw JSON body budget: 1,000,000 characters;
- maximum traversal node count: 20,000;
- maximum nesting depth: 32;
- final serialized JSON length is checked again to account for escaping;
- malformed/oversized payloads fail with `INVALID_JSON_BODY` before fetch.

Regression tests cover oversized strings, deeply nested objects and excessive node counts. The change does not replace server request-size limits, streaming/backpressure, or browser performance testing.

## 2. Exact-head validation

The PR head `6945a7485f7ed5bbacb536def4280cbf9d17d76c` passed:
- frontend dependency installation, type-check/build and contract tests;
- frontend parser and dependency-free navigation tests;
- tenant isolation and privacy contract suite, including FMP, MAC, Developer Platform, lifecycle and audit/outbox invariants;
- recovery documentation invariants;
- Round118/Round123 recovery artifact integrity.

All jobs in the inspected workflows completed successfully before merge. This is CI evidence for the changed branch, not deployed runtime or full-system acceptance.

## 3. Whole-corpus documentation evidence and limits

The last completed automated whole-corpus integrity scan remains workflow [53240125806](https://github.com/AMMBureau/ammbureau/actions/runs/53240125806), on canonical main base `57df3f9506a8e71659ac94172ef3d51dfaeaedb2`. It reported 746 text files scanned, 720/720 catalogue entries validated, 1,029 local links checked with zero unresolved links, zero high-confidence credential-pattern findings, and 24 public pages plus four official destinations validated.

PR #1181 changed only frontend source and tests, not documentation; the scan's documentation inputs therefore remain unchanged at this checkpoint. The next documentation-content change must trigger a fresh exact-head scan.

This automated evidence does not establish a human semantic review of every document, factual correctness, legal/compliance approval, complete historical source recovery, or absence of all secrets/personal data. The human semantic audit remains open and must continue in traceable batches with provenance, supersession, contradiction and status-accuracy records.

## 4. Responsiveness — current boundary

### Frontend
The merged request-body preflight guard closes one measurable main-thread risk: unbounded synchronous cloning/serialization of caller-supplied JSON before the transport deadline starts. Existing source contracts also cover narrow viewport layout, overflow, safe areas, touch targets, reduced motion and mobile navigation behavior.

Still outstanding: browser-rendered 320px-to-ultrawide validation, landscape/notched iOS and Android, zoom/reflow, keyboard and screen-reader journeys, slow/offline network, authenticated end-to-end flows, and performance profiling on representative devices.

### Backend
Earlier merged work applies operation-specific MongoDB query execution and cardinality bounds to selected FMP, member profile/safety, active-request preflight, OAuth and WooCommerce paths. Shared transaction code bounds the commit command but explicitly does not bound every callback operation or uncertain-commit reconciliation.

Still outstanding: end-to-end instrumentation and operation-specific bounds for connection-pool acquisition, network/DNS/TLS/database selection, authorization/provider calls, full transaction callbacks, worker queue/backpressure/retries, serialization/streaming, and p50/p95/p99 latency under load. A browser timeout or database `maxTimeMS` is not a universal backend deadline. Never claim an uncancellable transaction stopped merely because a `Promise.race` timed out.

## 5. Parallel implementation priorities

The canonical issue tree keeps the following workstreams open and parallel where dependencies permit:

- #91 authenticated frontend recovery and operationalisation; #6 reproducible dependency installation/build; #54 Round20/Iteration16 security/source reconciliation.
- #1155 end-to-end CP/ACC/AROC/AROCC/ADW integration; #1156 CP publication/approval/acceptance; #1157 ACC evidence verification and reconciliation; #1158 AROC agreement-backed entitlements; #1159 AROCC exact calculations and immutable payable instructions; #1160 ADW wallet disbursement and settlement.
- MAC/MAD vault, write-only provisioning, provider adapters, environment sync, release/rollback and auditable demo lifecycle.
- Developer Platform, WordPress/WooCommerce scopes, tenant mapping, consent, webhooks, replay safety and erasure coordination.
- Privacy export/erasure execution, append-only audit/evidence, chapters, messaging/media, accessibility/localization, monitoring, recovery and release operations.

### ACC next safe slice

Round857's source reinspection remains authoritative: the current ACC record is an immutable intake claim, not verified evidence or a reconciled funds event. The reconciliation validator is pure policy only. The next safe implementation slice is a distinct tenant-scoped append-only reconciliation decision record/service, bound to the exact immutable intake record and evidence object version/digest, with independent reviewer identity, exact currency/amount/source matching, idempotent conflict behavior, and atomic audit/outbox. Evidence-byte integrity and provider/bank sandbox verification must remain separate gates. The intake record must never be mutated to represent reconciliation.

## 6. Release status

Production remains **NO-GO**. No real contribution acceptance, live investment/return entitlement, ledger recognition or payout is enabled by this checkpoint. CI success does not equal operational acceptance. Continue exact-head tests, post-merge checks, runtime/load evidence, security/privacy review, jurisdiction/provider approvals and recovery/rollback acceptance before any promotion.
