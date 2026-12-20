# Round270 — worldwide country catalogue test coverage and repository status

Date: 2026-12-20
Repository: https://github.com/AMMBureau/ammbureau
Base main commit: `ff9c9eee7dc76ddccbd926bd97934bae6bc3c8a3`

## Merged change — PR #202

PR [#202](https://github.com/AMMBureau/ammbureau/pull/202) merged as `ff9c9eee7dc76ddccbd926bd97934bae6bc3c8a3`.

The test-only change extends `frontend/tests/countries.test.mjs` to verify:
- exact ISO alpha-2 lookup for every one of the 249 entries;
- whitespace-only search returns the entire catalogue;
- returned names are in stable alphabetical order.

PR-head checks all passed:
- Frontend build, TypeScript/Vite and contract suite: [run 50588504922](https://github.com/AMMBureau/ammbureau/actions/runs/50588504922) — passed.
- Frontend navigation tests: [run 50588504878](https://github.com/AMMBureau/ammbureau/actions/runs/50588504878) — passed.
- Recovery documentation invariants: [run 50588504851](https://github.com/AMMBureau/ammbureau/actions/runs/50588504851) — passed.

Post-merge verification at time of this report:
- Recovery documentation invariants: [run 50588545176](https://github.com/AMMBureau/ammbureau/actions/runs/50588545176) — passed.
- Frontend build: [run 50588545166](https://github.com/AMMBureau/ammbureau/actions/runs/50588545166) — in progress at report creation. Do not mark post-merge frontend validation complete until it concludes successfully.

## Country catalogue boundary

The existing `frontend/src/countries.mjs` contains 249 assigned ISO 3166-1 alpha-2 entries (states, territories, dependencies and special areas). PR #202 adds exhaustive code-search assertions for that committed catalogue; it does not modify the source data.

The Discover selector is still explicitly a preview:
- selections remain in browser memory during the app session;
- choices are not persisted to a member profile;
- no authenticated discovery API is called;
- no live search results are filtered by the selected country codes.

This is not a claim that every geographic or disputed entity in the world has an ISO 3166-1 alpha-2 code. Catalogue completeness is scoped to the assigned ISO alpha-2 set.

## Open pull-request review

The remaining open PRs at the time of this audit are intentionally drafts/incomplete recovery candidates:
- #149 Round221 CSRF middleware test preservation;
- #60 Round131 audit-integrity source-lineage reconciliation;
- #59 Round130 durable audit-intent candidate;
- #43 Round29 two-file recovery candidate;
- #37 audit-integrity transactional outbox remediation design.

They were not merged: draft/incomplete recovery material must not be merged as production implementation without payload integrity, lineage reconciliation, full diff review and applicable runtime tests.

## Major outstanding release gates

1. Reconcile Round20, Round23/Iteration16 and subsequent security changes against recovered source archives.
2. Recover missing historical payloads including Round68 and Round129–131/Round161–163 where still absent; verify hashes and provenance, never fabricate archives.
3. Integrate the complete frontend and authenticated user journeys; replace preview-only module placeholders.
4. Restore a reproducible root/server dependency graph and full production build.
5. Wire member discovery to authenticated APIs with server-derived tenant/chapter scope, explicit consent and audit/outbox guarantees.
6. Complete API/database integration, migration validation, browser E2E, privacy erasure, backup/restore and security acceptance.
7. Implement operational MAC/MAD deployment control plane, vault references, provider adapters and release orchestration.
8. Complete authenticated autonomous-agent lifecycle, memory/RAG/tool governance, approvals and monitoring.
9. Enable required GitHub branch protection. The branch API currently reports `main.protected=false`; the connected integration cannot configure branch protection. Repository administrator action is required.

## Release decision

**PRODUCTION: NO-GO.**

Passing frontend preview tests does not establish a complete application build, authenticated runtime, tenant-isolated live discovery, MAC, autonomous agent, deployment or production security acceptance.

Do not commit credentials, private member data, production connection strings or secret values. Keep only secret names and safe handling procedures in the repository; store values in the approved vault.
