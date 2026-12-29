# Round677 — live source-surface inventory and audit/outbox PR review

Date: 2026-12-28
Inspected canonical baseline: `main` at `4bd946f0f9750c16e765d7672c32326d5be887aa`.

## Method and repository shape

- Read the recursive Git tree for the exact inspected `main` baseline; GitHub returned 901 tracked entries and did not mark the tree truncated.
- The repository has top-level `.github/`, `docs/`, `frontend/`, `integrations/`, `recovery/`, `scripts/`, and `server/` directories, plus `README.md` and `RECOVERY_STATUS.md`.
- No root `package.json` is present in the inspected tree. The React/Vite workspace is under `frontend/`.
- The frontend source includes `App.tsx`, `main.tsx`, a country catalogue and test, navigation/API client, and multiple lifecycle/policy modules with focused tests. Examples include account security, agent execution, chapter membership/events/services, data rights, discovery eligibility/preferences, introductions, invoice reconciliation, member profile/blocking/consent/media, membership entitlements, notifications/outbox, private messaging, provider webhook inbox, safety cases, saved searches, tenant lifecycle/staff access, verification and Wali consent.
- The server tree contains selected policy modules and tests, Mongoose models, tenant scope/context and query-safety helpers, data-rights/erasure/cross-border policies, developer application/OAuth policies, notification outbox policies, and WooCommerce webhook security policy.
- The inspected server tree does not establish a complete authenticated API bootstrap, route registration graph, service graph or running worker graph. A model, lifecycle contract or policy test is not evidence of an operational endpoint.
- WordPress and WooCommerce integration directories are present. Directory presence alone does not prove a fully authenticated, durable, live integration.

## Audit/outbox PR disposition

### PR #37 — design only

- Open PR: https://github.com/AMMBureau/ammbureau/pull/37
- Head: `89aaafcd7abe8f8be6c51727ecc9fff3f89e77d2`
- Base: `ba67183446ad858cc0bef270c66e2c1822c614e1`, which is behind the inspected current `main`.
- Exactly one changed file: `docs/CANDIDATE_AUDIT_INTEGRITY_TRANSACTIONAL_OUTBOX_DESIGN.md`.
- Its only observed workflow run is recovery governance and succeeded. This is not the full current PR check suite and does not validate application behavior.
- Review decision: keep open and do not merge as an implementation. The design is useful, but it is explicitly design/review-only, predates current main, and the issue still lacks a reconciled mutation graph plus replica-set transaction/failure-injection evidence.

### PR #59 — partial evidence only

- Open PR: https://github.com/AMMBureau/ammbureau/pull/59
- Head: `8d52f649b6a0934b19b48bbcfffce00192edfcd3`
- Base: `723e5c40bf9cf4784f0a900b3efd3b9942926afd), behind the inspected current `main`.
- PR description records a partial Round130 audit-intent candidate, not global audit-integrity remediation. Its own limitations say other audit call sites remain unmigrated and business mutations are not transactionally coupled to intent completion.
- Its observed recovery-governance workflow succeeded; this is not sufficient evidence for source integration or production acceptance.
- Review decision: preserve as historical evidence; do not merge it as an application implementation or close issue #32.

### Current issue #32 acceptance gap

The canonical issue remains open. The remaining implementation needs the complete source-backed inventory of critical mutation handlers, transaction/session propagation or a durable outbox committed atomically with each mutation, idempotent delivery, redaction and tenant-scoped operator controls, failure injection, and disposable MongoDB replica-set acceptance. The current main policy/model foundations do not prove those runtime properties.

## Parallel workstream consequences

1. **Frontend (#91):** the current main has a substantial preview and lifecycle-contract surface, not an empty frontend. Continue by mapping each route/screen to authenticated API contracts, tenant permissions, consent, persistence and E2E acceptance. Do not relabel preview-only flows as operational.
2. **Full build/runtime (#6):** root application packaging/bootstrap remains unverified; preserve the separate frontend workspace. Recover authentic server/build configuration rather than fabricating manifests or entrypoints.
3. **Recovery (#160/#54):** retain the verified Round20/23/Iteration16 evidence and selective decisions. Do not overlay historical snapshots onto main; reconcile exact missing payloads and file-level provenance.
4. **Developer Platform/WooCommerce (#728/#729):** current policy foundations are useful but do not constitute persistent app/credential lifecycle, sandbox, authenticated API, durable webhook processing or complete plugin runtime.
5. **Privacy/cross-border/MAC/MAD/agent:** continue the authenticated lifecycle and operational adapters as distinct lanes. Secret values remain outside Git; production and external provisioning remain gated.

## Verification boundary

- This report is a source-tree and PR-metadata audit, not a code change or runtime test.
- No full root application build, authenticated API, live MongoDB, WordPress/WooCommerce runtime, Telegram webhook, MAC vault write, or production deployment was performed.
- Production remains **NO-GO**.
- Repository branch protection was observed disabled on the inspected `main`; the integration does not expose the administrator permission needed to enable it. Continue to isolate source changes and require exact-head CI evidence.

## Next actions

- Refresh PR #37 and #59 against current main only after source lineage and branch governance prerequisites are resolved; preserve them as evidence meanwhile.
- Build a route-to-screen-to-model-to-permission matrix for the current frontend and recovered server candidates.
- Recover the full authenticated server bootstrap and complete dependency/build graph from verified source artifacts.
- Implement audit/outbox only in source-backed, testable slices with replica-set failure-injection coverage.
- Keep issue #32, #91, #160 and the ecosystem production gate open until their stated acceptance criteria are met.
