# Round869 — bounded erasure inventory collection and parallel engineering checkpoint

**Date:** 2 January 2027  
**Canonical source baseline:** `6f9f938fc4905c7e87363b2c25101a10783949d7`  
**Implementation:** [PR #1202](https://github.com/AMMBureau/ammbureau/pull/1202)

## 1. Backend responsiveness: erasure-preview inventory deadline

The erasure-preview service already bounded its direct request and legal-hold MongoDB queries, but its trusted `collectErasureInventory` dependency was awaited without a service-level operation deadline or cancellation contract. A stalled collector could keep the preview transaction open indefinitely.

PR #1202:
- Applies a default 10-second inventory-collection deadline.
- Allows server-side configuration from 1 to 30 seconds; invalid values fail before opening a transaction.
- Passes an AbortSignal to the trusted inventory collector.
- Aborts on timeout and fails with `ERASURE_PREVIEW_INVENTORY_TIMEOUT`.
- Prevents plan and audit persistence after timeout.
- Adds regressions for a stalled collector, cancellation, no plan/audit writes and invalid deadline configuration.

Exact PR-head checks passed: audit and data-rights policy, frontend build and complete workspace test command, tenant-isolation/privacy contracts, recovery documentation invariants, and Round118/Round123 recovery artifact integrity.

The service now bounds its wait and requests cancellation. The trusted inventory adapter must honor the supplied signal and use bounded database operations internally. No production inventory adapter or live replica-set test is established by this PR. Erasure, export and anonymization remain disabled.

Canonical-main post-merge checks subsequently passed: audit/data-rights policy, frontend build/tests, tenant-isolation/privacy contracts and all three recovery governance jobs (PR #1202).


## 2. FMP agreement lifecycle verifier deadlines

PR #1204 merged at `3a84b5cd5f9f9c45e4588bda7fd94e9537f5dcf9`. The FMP agreement lifecycle service now bounds each injected authorization, governance, counterparty-signature, evidence-reference and activation-eligibility verifier with a default 10-second deadline (server-side configurable from 1 to 30 seconds). Each verifier receives an AbortSignal; a timeout fails closed, aborts the transaction and prevents agreement compare-and-set or audit success.

Exact-head FMP policy tests, frontend build/tests, tenant/privacy contracts and recovery governance passed. Canonical-main post-merge FMP policy, frontend build/tests, tenant/privacy and recovery checks also passed.

This bounds each verifier operation individually; it is not a production route or provider integration. The verifier adapters must honor cancellation and use bounded DB/network operations. It does not create the missing instrument-specific entitlement engine or enable agreement activation, contribution receipt recognition, ledger posting or payouts.

## 3. Frontend mobile navigation consistency

PR #1206 merged at `576655dc16a6e59c8c6e8811e19f9efa9b79c7cf`. The Help & support preview action inside the mobile drawer now closes the drawer after selecting its destination, matching the primary navigation links. A responsive contract regression test covers the behavior. Exact-head frontend build/typecheck/tests, navigation tests, tenant/privacy contracts and recovery governance passed; canonical-main post-merge frontend and recovery checks passed.

This is a focused preview-shell interaction correction, not browser/device geometry or complete authenticated frontend acceptance.

## 4. Frontend mobile-to-desktop transition

PR #1209 merged at `904c89b7a860484be5e01b702c96a4f60ea72ce2`. When the viewport crossed above the 760px mobile breakpoint while the navigation drawer was open, the mobile React state previously remained active after the CSS hid the scrim and mobile menu affordance. This left desktop main content inert/aria-hidden and retained the mobile focus trap and document/body overflow lock.

The app now clears mobile drawer state on resize above 760px and removes the resize listener on unmount. Regression contracts were added to both responsive test suites. Exact-head frontend build/typecheck/tests, navigation tests, tenant/privacy contracts and recovery governance passed. Canonical-main post-merge frontend build/tests and all recovery governance checks passed.

This fixes the source-identified responsive state transition. It does not replace browser/device viewport, keyboard/screen-reader/zoom or authenticated journey acceptance.

## 5. Frontend and backend responsiveness boundary

The current frontend remains an interactive preview shell. Its mobile drawer, safe-area, country-list and source-level responsive regressions have targeted fixes, but real browser geometry, device emulation, accessibility/zoom and authenticated API journeys are not yet accepted. The complete recovered Round23 application is not integrated as the canonical product.

The backend contains selected tenant-scoped models, policies, transaction-backed services and bounded query/worker operations. It is not a verified complete server bootstrap, route graph or production runtime. Query deadlines and unit tests do not establish p50/p95/p99 latency, MongoDB pool saturation, replica-set concurrency or live provider behavior.

## 6. Parallel programme still open

Continue in parallel:
- Complete frontend recovery, authenticated API integration, browser/device E2E and accessibility.
- Root dependency/build graph, server composition, bounded route/worker I/O, MongoDB concurrency and load/latency tests.
- CP, ACC, AROC, AROCC and ADW complete lifecycle, with no live funds, ledger activation or payouts before legal/provider/custody gates.
- MAC/MAD, secret-vault provisioning, deployment adapters, monitoring and rollback.
- Developer Platform, WordPress/WooCommerce and third-party integration lifecycle.
- Privacy export/erasure execution, independent review, jurisdiction and cross-border transfer enforcement.
- Autonomous agent/Telegram integration and historical source/archive recovery.
- Full semantic, legal and privacy review of historical documentation and mapping of all 97 requirements to source and acceptance evidence.

## 7. Documentation and release status

The Round869 PR-head whole-corpus integrity scan passed:
- **758** text files scanned.
- **732/732** eligible repository files represented exactly once in the searchable catalogue; zero catalogue errors.
- **1,046** local links checked; **zero** unresolved local links.
- **Zero** secret-pattern findings.
- **24** public pages and **4** official-link destinations validated; owner-supplied channel register and Metricool privacy redaction checks passed.

These are automated inventory, link, secret-pattern and public-destination checks. They do not prove semantic accuracy, completeness, legal correctness or privacy compliance for every historical document. Full human semantic/legal review and requirement-to-source evidence mapping remain open.

**Production remains NO-GO.** No full authenticated product, live server composition, disposable replica-set acceptance, browser/device acceptance, production inventory adapter, erasure executor or live financial capability is claimed.
