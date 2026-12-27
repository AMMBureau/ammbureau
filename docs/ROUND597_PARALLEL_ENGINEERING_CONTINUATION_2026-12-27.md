# Round597 — parallel engineering continuation checkpoint

**Date:** 27 December 2026  
**Base:** canonical `main` at `c29d03db197b7171c90074ea52bbd167b128a78e`  
**Release decision:** **NO-GO**  
**Evidence rule:** distinguish code merged, candidate PR, CI status, preview behavior, authenticated runtime and production acceptance.

## 1. Verified changes in this continuation

### AMG campaign policy — merged
- PR [#666](https://github.com/AMMBureau/ammbureau/pull/666) merged as `04310093bfbfe0bde402b4bf64fc5d033b394352`.
- Adds a pure manual campaign-draft policy, closed aggregate-targeting allowlists, member-level/sensitive-targeting rejection, campaign date/budget/destination checks and provider actions disabled by default.
- Its campaign policy, frontend build/tests and recovery governance workflows passed on the final PR head before merge.
- This is not a campaign registry, approval workflow, persistence service, attribution system, provider adapter, budget ledger or publishing capability. Issue #662 remains open.

### Transfer-consent state snapshot — merged
- PR [#668](https://github.com/AMMBureau/ammbureau/pull/668) merged as `c29d03db197b7171c90074ea52bbd167b128a78e`.
- The pure transfer-consent lifecycle policy now snapshots own enumerable data-descriptor values into a null-prototype record. Later checks no longer read through the caller-supplied object and therefore cannot be substituted by a Proxy `get` trap after descriptor validation.
- Added regression coverage for status substitution and hostile `ownKeys` behavior.
- Exact-head tenant/privacy, recovery-artifact and frontend build checks passed before merge. This remains a persistence invariant, not authenticated consent capture, revocation authorization, durable audit or universal egress enforcement.

### AMMB Connect WordPress attribute hardening — candidate
- PR [#667](https://github.com/AMMBureau/ammbureau/pull/667) remains open on branch `fix/wordpress-shortcode-attribute-types`.
- Adds bounded string normalization for public shortcode and Gutenberg block text before context-specific escaping, with regression tests for arrays, objects and oversized strings.
- Earlier CI exposed a PHP namespace typo, then a misplaced normalization block, and then a test assertion coupled to an unconfigured portal link. Those defects were corrected in the candidate branch.
- The latest exact-head PHP matrix, WordPress runtime and recovery checks are queued/pending at this checkpoint. Do not merge until the final exact-head run is green.

## 2. Frontend country catalogue status

- `frontend/src/countries.mjs` contains 249 unique ISO 3166-1 alpha-2 country/territory entries.
- `searchCountries` supports exact code, aliases, accent-insensitive name search and full alphabetical results.
- `frontend/src/App.tsx` includes the Discover country preference catalogue, a full-list expansion control and an accessible scrollable results region.
- The current implementation is a browser-local preview preference. It is not authenticated profile persistence and does not prove live discovery filtering. Issue #91 remains open for whole-frontend recovery and operationalisation.

## 3. Parallel programme status

Continue the 16 delivery tracks from Round596 without collapsing them into a single module:

1. Historical source recovery and provenance reconciliation.
2. Root dependency graph, reproducible install and complete application build.
3. Authentication, MFA, passkeys, recovery and sessions.
4. Tenant isolation and authorization across routes, services and workers.
5. Profiles, discovery, matching, fairness and block enforcement.
6. Introductions and Wali/family consent, delegation and revocation.
7. Verification, moderation, safeguarding, evidence and appeals.
8. Messaging, media, realtime and notification delivery.
9. Chapters, events, matchmakers, counselors and services.
10. Billing, subscriptions, webhooks and entitlements.
11. Privacy export, erasure, legal holds and backup propagation.
12. Transactional audit/outbox, observability and incident response.
13. MAC deployment registry, write-only vault and provider adapters.
14. MAD demo-data lifecycle and cleanup.
15. Autonomous agent, tenant-isolated RAG, approvals and Telegram.
16. Global jurisdiction research, accessibility, localization, performance and disaster recovery.

Critical tracked issues remain #6, #32, #47, #90, #91, #103, #110, #160, #420 and #453. Open recovery candidates #37, #43, #59, #60 and #149 retain their provenance/completeness holds; do not promote them as executable source without their recorded prerequisites. PR #665 remains open for Round20/Round23/Iteration16 reconciliation evidence.

## 4. Release and governance holds

- No root full-application dependency graph or complete authenticated server bootstrap/routes/services/workers has been accepted.
- The preview workspace and isolated contract tests do not establish end-to-end member journeys.
- No live MongoDB/API/browser multi-tenant acceptance, universal transfer egress enforcement, privacy erasure executor, transactional audit/outbox, MAC vault, MAD cleanup, live agent/Telegram integration, or production rollback evidence is accepted by this checkpoint.
- Do not provision secrets through Git, chat, frontend bundles or WordPress options.
- Do not publish, spend, send member data to providers, activate Telegram webhooks or deploy production workloads without their explicit technical/security acceptance gates.

**All original requirements remain UNVERIFIED until requirement-specific evidence is recorded. Production remains NO-GO.** This checkpoint records completed work and the observed queue; it does not claim background execution after this session.
