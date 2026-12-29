# Round679 — authenticated runtime graph and parallel engineering gates

Date: 2026-12-29
Inspected baseline: `cfae417aa50e46249f34ccbb0b3b2c30d62f18ea` (main)

## Purpose

Record a fresh repository-wide checkpoint after Round678. This is an evidence and sequencing record, not a claim that missing runtime components have been implemented. It keeps the parallel workstreams independently actionable and prevents frontend contracts or server policy helpers from being mistaken for an operational application.

## Verified repository state

- The recursive Git tree returned 905 entries and was not truncated.
- The root contains `.github/`, `docs/`, `frontend/`, `integrations/`, `recovery/`, `scripts/`, and `server/`; there is no root `package.json`. The frontend is a separate workspace with `frontend/package.json` and `frontend/package-lock.json`.
- The server tree contains policy modules, tests, and Mongoose models. The inspected complete server path inventory contains no API bootstrap, route/router registration module, server application entrypoint, service composition root, or operational worker entrypoint.
- `frontend/src/main.tsx` mounts the React preview application. `frontend/src/apiClient.mjs` is a same-origin transport boundary and explicitly leaves authentication and authorization to the server; it is not evidence of a connected API.
- The Round678 register maps all 17 preview navigation areas and four adjacent ecosystem surfaces. Its global gates remain accurate: authenticated API bootstrap and route registration are not established; browser session is not connected in preview; tenant/role/chapter scope, consent and object-level authorization need route/runtime verification; persisted end-to-end workflows are not established.
- Discover currently imports a shared country catalogue containing 249 unique ISO alpha-2 entries. The component initializes the full catalogue as expanded, offers search and an expand/compact control, and labels selections as browser-local preview preferences rather than live discovery. Existing tests cover catalogue size/uniqueness, common omitted territories, alias search and expanded-list affordances. This verifies source-level behaviour, not a deployed-browser acceptance run.
- Both post-merge push workflows for Round678 commit `cfae417aa50e46249f34ccbb0b3b2c30d62f18ea` completed successfully: frontend build/tests and recovery governance checks.
- GitHub reports `main` branch protection disabled. This checkpoint does not claim the branch is protected.

## Parallel workstreams and next acceptance evidence

| Workstream | Current evidence | Next engineering slice | Required acceptance before operational status |
|---|---|---|---|
| Frontend and authenticated API | React preview, lifecycle contracts, API transport client, screen-to-contract register | Recover complete source graph; establish authenticated server bootstrap and route registry; wire a first vertical slice without inventing endpoints | Authenticated browser E2E; server-derived identity and tenant scope; object ownership, consent, role and chapter negative tests |
| Member profile and privacy | Profile, consent, media, blocking and data-rights client contracts; selected server policies/models | Connect profile ownership and consent routes only after route contracts are source-backed; complete erasure executor separately | Cross-account denial, consent revocation, storage lifecycle, legal-hold and erasure evidence |
| Discovery and introductions | 249-entry country catalogue and client discovery/intro contracts | Validate deployed full-list interaction and build server-side eligibility/search/participant authorization | Search/selection E2E, persisted preferences, consent-aware filtering, cross-tenant and nonparticipant denial |
| Wali and family | Wali consent client contract and relationship/consent models | Bind invitations to authenticated identities and implement revocable consent routes | Invitation expiry, identity binding, revocation, step-up and unauthorized participant tests |
| Verification, reports and moderation | Client lifecycle contracts and case/evidence/appeal models | Recover route/service lineage; implement reviewer separation and evidence access only from verified contracts | Evidence upload/scanning/retention, reviewer permissions, appeal separation and chain-of-custody tests |
| Chapters, events and services | Client lifecycle contracts and chapter/event/appointment models | Implement membership, capacity and booking service slices after API composition root exists | Tenant/chapter boundary tests, approval workflow, capacity race/idempotency tests |
| Notifications and audit | Append-only/audit and outbox policies/models; worker policy transitions | Build transactionally coupled mutation + audit + outbox repository/service layer; use atomic lease compare-and-set | Disposable MongoDB replica-set tests for rollback, duplicate delivery, crash/retry, lease loss, redaction and tamper evidence |
| MAC and MAD | Provider contract/client lifecycle and selected policy/model foundations | Recover vault contract and write-only provisioning; implement reversible synthetic-data lifecycle independently | Secret redaction/rotation/revocation/audit; provider adapter staging; demo provenance and guarded deletion |
| Agent and Telegram | Client agent contracts; Telegram credentials not provisioned | Recover shared agent runtime and MAC vault route before bot provisioning | Tool allowlist/approval, human handoff, tenant scope, webhook signature/replay/rotation and staging tests |
| Developer Platform | Developer application and OAuth/PKCE policy foundations | Persist developer teams/apps and implement authenticated OAuth lifecycle | PKCE/state/redirect tests, credential vault lifecycle, sandbox quotas, app review and webhook operations |
| WooCommerce / WordPress | Webhook signature/tenant binding policy and frontend inbox lifecycle | Build installable plugin and durable idempotent inbox/outbox adapter | Raw-body signature, store binding, replay, dedupe, retry/dead-letter, uninstall and credential rotation tests |
| Billing, FMP and marketing | Selected catalogue/policy/client lifecycle foundations | Keep simulated/demo flows isolated; implement provider-neutral operational contracts in separate slices | Ledger reconciliation, refunds/entitlements, consent, tax/compliance review; no real-money enablement without explicit release gates |
| Cross-border and data rights | Transfer assessment and consent policy/model foundations | Complete universal egress inventory and route enforcement; complete erasure execution | Jurisdictional assessment coverage, onward-transfer evidence, consent withdrawal and verified erasure |

## Recovery PR disposition

- PR #43 remains partial Round29 evidence: only two of eight manifest-listed source files are preserved, the Round28 parent archive is missing, and the candidate depends on unavailable parent source. Keep it as evidence; do not merge or cherry-pick into application paths.
- PR #60 remains Round131 audit-lineage evidence describing an unresolved Round98/Round130 conflict. It does not resolve audit integrity or authorize source integration. Require exact archive/hash replay and source-level comparison before any integration.
- PR #37 remains a design-only audit/outbox document; PR #59 remains partial Round130 audit-intent evidence. Neither is a complete runtime implementation.
- Do not use historical candidate source to overwrite canonical files without exact parent provenance, sequential replay, tests and a reviewable reconciliation diff.

## Release gates and safety boundaries

Production remains **NO-GO**. Successful frontend and governance workflows are necessary but do not prove authenticated backend operation, persistent database workflows, tenant isolation in a live replica set, provider delivery, browser acceptance or recovery/rollback.

Do not perform production deployment, live database migrations, secret writes, Telegram webhook activation, payment collection, payout or other real-money operations until their respective staging, security, legal/compliance and rollback gates pass. Credentials and secret values must remain outside Git; repository documentation may contain secret names and handling procedures only.

## Immediate sequence

1. Keep the Round678 frontend/recovery checks green and verify each new main commit's push workflows.
2. Continue source/archive recovery and exact lineage reconciliation in isolated branches.
3. Establish the authenticated API composition root and route registry from recovered source; do not fabricate endpoints to satisfy preview screens.
4. Implement and test one server-backed vertical slice at a time, starting with member profile/consent and discovery eligibility, while independent workstreams continue in parallel.
5. Implement durable audit/outbox transaction coupling and disposable replica-set failure tests before claiming audit or notification delivery is operational.
6. Resolve repository branch protection through an account with the required administration permission; do not claim it is enabled until GitHub confirms it.

This document is a checkpoint and backlog contract. It does not close issues or change release status.
