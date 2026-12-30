# Round794 — parallel CI dependency coverage repairs — 30 December 2026

**Canonical repository:** `AMMBureau/ammbureau`  
**Programme:** Developer Platform / OAuth and Privacy / Cross-border transfer authorization  
**Status:** Two workflow repairs committed; both focused policy workflows passed. Recovery governance for the final commit was still running at report creation.

## 1. Developer Platform OAuth CAS workflow

Commit: `991d30147f39405b91b1fa5a2acf96b747d06334`

The Developer application registration workflow previously ran the authorization-code consumption compare-and-swap (CAS) tests in neither its command nor its path filters. The tests existed, but a change to the CAS policy could fail to trigger its own test workflow.

Updated `.github/workflows/developer-application-policy.yml`:
- Added `server/developerAuthorizationCodeConsumptionPolicy.mjs` and `server/developerAuthorizationCodeConsumptionPolicy.test.mjs` to push and pull-request path filters.
- Added the CAS policy test to the workflow's `node --test` command.

Verification:
- Developer application registration policy passed on exact commit `991d30147f39405b91b1fa5a2acf96b747d06334`: [run 52643750454](https://github.com/AMMBureau/ammbureau/actions/runs/52643750454).
- Recovery governance passed on that exact commit: [run 52643750437](https://github.com/AMMBureau/ammbureau/actions/runs/52643750437).

Issue #728 received a progress comment documenting the fix and its boundaries.

## 2. Cross-border transfer policy dependency workflow

Commit: `7fa5615a80a62d4c5bd61c981b2963c4b41f06cd`

The assessment adapter imports the onward-transfer evidence and transfer-consent lifecycle policy modules. Those dependency files were absent from the workflow's push/pull-request path filters, and their focused test suites were not explicitly executed by that workflow.

Updated `.github/workflows/cross-border-transfer-policy.yml`:
- Added `server/onwardTransferEvidencePolicy.mjs` and its test to push and pull-request path filters.
- Added `server/transferConsentStatePolicy.mjs` and its test to push and pull-request path filters.
- Added dedicated workflow steps to execute both dependency test suites.

Verification:
- Cross-border transfer authorization policy passed on exact commit `7fa5615a80a62d4c5bd61c981b2963c4b41f06cd`: [run 52643806892](https://github.com/AMMBureau/ammbureau/actions/runs/52643806892).
- Recovery governance on that exact commit: [run 52643806913](https://github.com/AMMBureau/ammbureau/actions/runs/52643806913) was still in progress when this report was written.

Issue #453 received a progress comment documenting the repair and explicitly distinguishing CI coverage from live egress enforcement.

## 3. Programme boundaries and remaining work

These changes improve CI trigger parity and dependency test execution. They do not claim that the corresponding product capabilities are operational.

Developer Platform still requires an authenticated application/API runtime, persistent app registration and consent, client authentication backed by MAC vault lifecycle, OAuth routes and production-grade authorization, refresh-token CAS/reuse-revocation integration, sandbox/portal, webhook dispatch operations and publication/review lifecycle.

Cross-border privacy still requires a tenant-scoped authenticated assessment registry, independent reviewer authorization, durable consent lookup, transactional audit, expiry/revocation processing and universal outbound-egress enforcement across every network-capable adapter and worker. Live MongoDB acceptance remains required.

The FMP ROI snapshot work from Round793 remains synthetic-only until authenticated route integration, model registration, replica-set concurrency and audit rollback tests, agreement linkage and reporting are accepted. No live funds or payouts are enabled.

**Operational classification:** CI coverage repairs merged directly to canonical `main`; they do not complete either module. Production remains **NO-GO** pending full recovery, application runtime, security, staging and operational acceptance.
