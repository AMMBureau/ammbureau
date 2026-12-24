# Round476 — tenant update input integrity and Discover country-list visibility

**Date:** 24 December 2026  
**Canonical main before this documentation checkpoint:** `51b1e392a5299657522370b550b9bd5c7698145e`  
**Production:** **NO-GO**  
**Requirement acceptance:** all 97 remain **UNVERIFIED — NOT ACCEPTED**.

## 1. Tenant update input integrity — PR #489

[PR #489](https://github.com/AMMBureau/ammbureau/pull/489) merged as `2103973328daa44b03ea5534e26b0b1f3278a8e6`.

Changes:
- Tenant update scanning now rejects arbitrary custom class instances nested in update payloads rather than treating them as opaque safe scalars.
- Date, RegExp and the existing recognized BSON scalar allowlist remain supported.
- Removed a duplicate callable-value check in the aggregation scanner.
- Added regression coverage for custom nested payloads and accepted scalar values.

All five exact-head checks passed before merge. The five post-merge checks also completed successfully. This is helper-level input hardening; it does not prove every database write path invokes the scanner or replace live adversarial MongoDB tenant-isolation acceptance.

## 2. Discover country-list visibility and keyboard access — PR #490

[PR #490](https://github.com/AMMBureau/ammbureau/pull/490) merged as `51b1e392a5299657522370b550b9bd5c7698145e`.

Changes:
- The existing 249-entry ISO 3166-1 alpha-2 country/territory catalogue remains intact.
- Discover now explicitly displays the number of matching results and explains that the list scrolls independently.
- Increased the responsive list viewport, added a visible boundary and contained scrolling.
- Exposed the results as a labelled, keyboard-focusable region with help text.
- Added regression tests for result count, scroll affordance and keyboard access.

The first exact-head CI attempt exposed a faulty test assertion; it was corrected on the PR branch. All five exact-head checks passed on the final head `56ea11075d7d86d653111a0dd2999e1fa34df4bf` before merge. Post-merge frontend build, tenant/privacy contracts and recovery artifact integrity passed; the post-merge recovery documentation invariant check was still running at the time of this report.

This improves the discoverability of the browser-local preference preview. It does not connect preferences to member accounts or apply them to live candidate discovery.

## 3. Live repository and release boundary

- Main after PR #490: `51b1e392a5299657522370b550b9bd5c7698145e`.
- Main branch protection remains disabled; repository administration must enable an appropriate ruleset and required checks.
- The frontend remains a preview shell with explicit not-connected states, not a fully authenticated production frontend.
- Selected backend models and lifecycle/policy helpers exist, but authenticated routes, durable workers, full service orchestration and live MongoDB acceptance remain incomplete.
- All 97 production requirements remain UNVERIFIED — NOT ACCEPTED.
- Production remains **NO-GO**.

## 4. Continue in parallel

Continue the 16 delivery tracks recorded in [Round468](./ROUND468_LIVE_WHOLE_ECOSYSTEM_RESEARCH_IMPLEMENTATION_2026-12-24.md): source recovery/provenance; frontend productization; identity/session/MFA; profiles/discovery; introductions/Wali; verification/safety/moderation; tenant/privacy/data rights; communications; community/services; billing/entitlements; agent/RAG/Telegram; MAC/MAD/deployment; cross-border governance; quality/accessibility/localization; operations/release assurance; and repository governance.

Do not promote preview or helper code to operational status without authenticated end-to-end evidence. Do not merge unreconciled recovery artifacts, weaken security controls or place secret values in repository documentation.
