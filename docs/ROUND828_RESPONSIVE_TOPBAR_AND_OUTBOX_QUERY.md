# Round828 — responsive topbar and bounded outbox query

## Canonical changes

### PR #1111 — 320px safe-area topbar fit
- Merged as `e3bcfc192e640869a8e32c93818e444bb0c4604c`.
- At 320–380px widths, the breadcrumb and account chip can shrink when horizontal safe-area insets reduce usable width. Primary icon controls retain the 44px touch-target baseline.
- Exact-head frontend build/typecheck/contracts, navigation, tenant/privacy and recovery checks passed. Canonical-main frontend build, tenant/privacy, recovery documentation and Round118/Round123 artifact-integrity workflows also passed.
- Browser/device landscape-notch, zoom/reflow, touch and assistive-technology acceptance remain open.

### PR #1112 — notification outbox worker record-read bound
- Merged as `4635a9a03cc2f9e28ad8f035383c800ccabc15c`.
- The tenant-scoped notification outbox record lookup now applies a 10-second MongoDB server-side query execution limit inside the existing transaction.
- The worker fails closed if the injected query adapter cannot enforce both `maxTimeMS` and session binding.
- Exact-head notification-outbox-worker, frontend build/typecheck/contracts, tenant/privacy and recovery checks passed.
- This limits server-side query execution only. It does not bound client/network latency, worker authorization callback duration, the entire transaction or commit acknowledgement. No unsafe promise race was added around an atomic write transaction; commit outcome uncertainty still requires reconciliation.

## Backend responsiveness coverage and remaining gaps

Recent bounded-operation work covers:
- Frontend API fetch and JSON body-read deadline, including immediate caller cancellation.
- Notification email message loading and provider delivery deadline with cooperative AbortSignal propagation.
- Developer webhook encrypted payload-store reads and repository claim/failure/completion persistence deadlines.
- Notification outbox worker record lookup server-side execution limit (this Round828 increment).

Adapter cancellation remains cooperative. Query maxTimeMS is not a network timeout. Transaction commit and database write outcomes must not be mislabeled as definite failure when acknowledgement is uncertain. Live database replica-set, deployed worker and production API runtime acceptance are not implied by unit/contract CI.

## Documentation corpus status

- Latest completed full automated corpus baseline before this update: Round827 validated 693/693 catalogue entries against 693 eligible files; scanned 719 text files; checked 978 repository-relative links; zero unresolved links; zero high-confidence credential-pattern findings. Public-channel checks covered 24 pages and four official destinations.
- Exact-head documentation-library workflow passed: 694/694 catalogue entries match 694 eligible files; 720 text files scanned; 980 repository-relative links checked; zero unresolved local links; zero high-confidence credential-pattern findings. Public-channel validation passed for 24 pages, four official-link destinations, owner-supplied channel register and Metricool privacy redaction.
- Automated pattern scanning cannot prove absence of all secrets or personal data. It is not a semantic review of every historical document/archive. Human semantic reconciliation, duplicate/supersession mapping, archive-member inventories, missing payload recovery and SHA-256 verification remain outstanding.

## Parallel work programme and release boundary

Continue in parallel across frontend recovery/authenticated UX, responsive and accessibility acceptance, backend bootstrap/routes/workers, auth and tenant isolation, member/discovery/introduction/Wali journeys, messaging/media/notifications, verification/moderation/safety, chapters/events/services, FMP finance and partnerships, Developer Platform/OAuth/webhooks, MAC/MAD, WordPress/WooCommerce, privacy/data rights, jurisdiction/transfer controls, autonomous agent workspace, recovery lineage and documentation.

The frontend remains a preview shell; the canonical backend still lacks a verified complete production bootstrap, authenticated route composition and worker deployment. All 97 security requirements remain **UNVERIFIED — NOT ACCEPTED**. Production remains **NO-GO** pending authenticated runtime, live database/worker, security/privacy, browser/device accessibility, deployment/rollback/monitoring and staging acceptance. Never store secret values in documentation; retain secret identifiers and approved handling procedures only.
