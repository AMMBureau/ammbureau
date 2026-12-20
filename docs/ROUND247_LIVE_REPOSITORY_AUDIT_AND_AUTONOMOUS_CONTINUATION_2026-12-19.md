# Round247 — live repository audit and autonomous continuation (19 December 2026)

## Observation point

- Repository: `AMMBureau/ammbureau`
- Canonical branch: `main`
- Verified main HEAD: `0b6efa0b39771ffb652d2e344ace01437df88a1b`
- Recursive tree: 439 entries; response was not truncated.
- Repository default branch: `main`; connected account has admin, maintain, push, triage and pull permissions.

This checkpoint supersedes older tree counts and stale statements about the repository being empty. It does not change the release decision.

## Current source boundary

Present on `main`:
- `frontend/`: React 19 / Vite / TypeScript preview workspace, its own package manifest and lockfile, app shell, navigation, worldwide country/territory dataset, and contract tests.
- `server/models/`: 26 Mongoose model files for core member, tenant, introduction, Wali, moderation, verification, notification, consent and erasure concepts.
- `server/tenantContext.ts`, `server/tenantQuerySafety.mjs`, and `server/memberPrivacy.mjs`, with declarations and focused tests.
- Documentation, recovery evidence, governance scripts and GitHub Actions workflows.

Still absent from canonical `main`:
- Root-level `package.json`, root lockfile and root TypeScript project configuration.
- A complete backend HTTP entry point such as `server/index.ts`, integrated route/service/worker/bootstrap layer and full dependency graph.
- A complete recovered product frontend connected to authenticated APIs. The current frontend remains a preview shell; local role selection and placeholder module actions are not authentication or server authorization.
- A verified live authenticated deployment and operational ecosystem lifecycle.

The frontend package lockfile/build workflow applies only to `frontend/`; it is not the full application's dependency lockfile.

## Latest CI evidence

At this observation point, the following GitHub Actions runs completed successfully on the exact current `main` HEAD:
- [Recovery governance checks](https://github.com/AMMBureau/ammbureau/actions/runs/50493896076) — success.
- [Tenant query safety](https://github.com/AMMBureau/ammbureau/actions/runs/50493896051) — success.

The frontend build and 23 contract tests previously passed on frontend commit `cda76f4da897694fa1f7ae57546736f863849e45` ([run](https://github.com/AMMBureau/ammbureau/actions/runs/50485304946)). Do not describe that earlier frontend run as a build of the complete application or as a test of every later main commit.

The privacy schema-default regression test was committed to current main in `0b6efa0`; an independently-created branch `test/round247-member-privacy-schema-defaults` contains the same test change as a duplicate commit. It is not a distinct fix and must not be merged as a duplicate.

## Open pull requests

Six open PRs were observed; all six are drafts:
- #169 — Round234 autonomous execution/remediation register.
- #149 — Round221/219 Express CSRF middleware test evidence.
- #60 — Round131 audit-integrity source-lineage reconciliation.
- #59 — Round130 durable audit-intent candidate evidence.
- #43 — partial Round29 source evidence.
- #37 — transactional-outbox remediation design.

None is approved for merge by this audit. In particular, preserve the known artifact-integrity hold on #149 and the incomplete/evidence-only status of #43, #59 and #60. PR #169 is a documentation checkpoint, not a substitute for application source integration. Inspect exact diffs, parent lineage, hashes, overlap and tests before any future promotion.

## Active issue register

The open canonical blockers include:
- #160 — historical source archive payload recovery and SHA-256 verification.
- #91 — complete frontend recovery, reconciliation and operationalisation.
- #90 — multi-dimensional autonomous AI chat-agent lifecycle.
- #110 — MAC provider-independent deployment control plane.
- #103 — Telegram integration with the shared autonomous agent.
- #54 — Iteration16 concurrency/security control reconciliation.
- #47 — traceability for all 97 requirements.
- #32 — durable/fail-closed audit logging or transactional outbox.
- #30 — exact Round72–76 patch recovery/replay.
- #6 — reproducible full-application dependency installation and production build.
- #4 and #3 — demo-data cleanup and MAC demo-data lifecycle.
- #1 — main-branch protection before canonical application source integration.

Continue these existing issues; do not create duplicates.

## Source-recovery decisions retained

Round246 independently revalidated the Round20, Round23 and Iteration16 archives and their ZIP integrity. The Round20 + exact manifest-declared Round23 three-file overlay passes 246 offline candidate tests; Round20 alone passes 244; Iteration16 alone passes 126. These are separate isolated candidate suites, not one integrated application test run.

Round20 and Iteration16 share 114 normalized paths: 48 identical and 66 divergent; Round20 has 119 one-sided paths and Iteration16 has 49. Iteration16 has valuable security hardening but also removes or weakens important Round20 MFA/session, authorization, moderation/erasure, notification lease/idempotency and deployment controls. Therefore:
- Do not wholesale-overlay either archive.
- Preserve Round20's broader product/security surface and apply the exact Round23 patch only to its verified parent.
- Port Iteration16 security changes selectively, with path-level provenance, call-site review and focused regression tests.
- Keep all recovered archives immutable and record every keep/port/adapt/reject decision.

## Ordered autonomous work

1. Continue resolving #160 and #30; recover missing later patch payloads and verify exact byte length, SHA-256, parent and patch replay.
2. Finish all 66 divergent-path decisions and review all 49 Iteration16-only paths; prioritize session/MFA, authorization, API client, notification concurrency, database least privilege, server routes, tenant middleware, demo metadata and model hooks.
3. Build a dedicated, non-production application integration branch from a verified coherent source baseline. Preserve both lineages and never force-push or overlay snapshots.
4. Restore the complete frontend/backend, root dependency graph, authentic lockfile, server bootstrap/routes/services/workers, migrations, tests and operational configuration as one compatible candidate.
5. Wire tenant isolation, member privacy, consent, authorization, CSRF/CSP, rate limits, audit/outbox, evidence scanning, erasure and notification idempotency across every applicable runtime boundary.
6. Replace frontend preview controls/placeholders with authenticated API workflows across all product modules, including the complete global country/territory search and accessibility/localization.
7. Implement and verify MAC/MAD vault, provider adapters, environment synchronization, release/rollback orchestration, secure Telegram provisioning and the autonomous-agent lifecycle.
8. Run clean full-project dependency installation, typecheck/build, offline tests, disposable MongoDB/API adversarial tests, authenticated browser E2E, accessibility, backup/restore and staging acceptance on one exact commit.
9. Verify branch protection and required checks; keep production disabled until all security, privacy, tenant-isolation, recovery, rollback and 97-requirement acceptance gates pass.

## Release decision

**PRODUCTION: NO-GO.** No complete authenticated AMMB application, live MongoDB/API lifecycle, MAC provider provisioning, Telegram integration or autonomous-agent lifecycle is certified by this checkpoint. The two passing current-main workflows are focused tenant-safety and recovery-governance checks only. Never commit secrets, credentials or private member data.
