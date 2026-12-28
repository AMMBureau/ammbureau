# Round670 — live parallel engineering programme — 28 December 2026

## Repository baseline

- Repository: `AMMBureau/ammbureau`
- Default branch: `main`
- Exact starting commit: `25a3c2b2ca5ac300bf99319501f3878a62200e2b`
- Latest verified change before this checkpoint: PR #915, cross-border assessment adapter snapshot hardening; merge commit `26e1d3df0c648aed06541e8ffd945d91d87a254a`.
- Canonical-main push workflow observed for the starting commit: recovery governance run 52390778483 completed successfully.
- GitHub branch metadata reports `main.protected=false` and `protection.enabled=false`. The connected integration cannot administer branch protection; repository-admin action remains required.
- This checkpoint is documentation/evidence only. It does not change application source, secrets, database state, integrations or deployment settings.

## Current engineering lanes

| Lane | Current evidence | Remaining acceptance work |
|---|---|---|
| Source recovery and integration (#91, #160, #30, #47, #54) | Recovery reports and partial artifacts are tracked; Round20, Iteration16 and Round23 remain the comparison/reconciliation anchors. | Recover exact missing bytes; hash and sequentially replay from verified parents; resolve conflicts without blind overlay; prove reproducible dependency install and full-app build before source promotion. |
| Frontend and member lifecycle | A frontend workspace and component-level preview/test workflows exist; the country selector contains the 249 ISO alpha-2 entries. | Connect flows to authenticated APIs and persisted profiles; complete discovery, introductions, Wali/family, verification, safety/moderation, chapters, messaging/media, notifications, billing, accessibility and localization; verify browser E2E. |
| Full application build and runtime (#6) | Frontend preview checks can pass independently of a complete application/server graph. | Restore pinned backend/frontend dependency graph, bootstrap, authenticated routes/services/workers, reproducible install, typecheck and production build. |
| Data rights and independent privacy review (#420) | Frontend/domain safeguards and server-side pure reviewer-identity policy exist; request/model descriptor hardening is present. | Wire identity policy into recovered authenticated handlers and workers; derive actor/tenant/subject from trusted context; enforce legal holds, durable audit/outbox, bounded erasure and backup propagation; run MongoDB/API/browser tests. |
| Cross-border transfers (#453) | PR #915 merged immutable assessment/consent/onward-transfer snapshots with adversarial tests. | Implement authenticated tenant-scoped registry and separation-of-duties workflow; atomic audited approval/revocation; expiry workers and revocation propagation; enforce policy at every egress path; run processor-specific runtime tests and obtain counsel-reviewed configuration. |
| Audit and outbox (#32, #37, #59, #60) | Append-only guards and partial durable-intent candidates are preserved as separate evidence. | Resolve source lineage; migrate every critical mutation; couple business writes and audit/outbox intent transactionally; test replica-set transactions, crashes, retries, redaction and recovery. |
| Developer Platform (#728) | Policy and architecture work is tracked separately from the integrated runtime. | Authenticated developer/org lifecycle, scoped credentials, sandbox, consent, app review/publishing, webhook delivery/replay/retries, SDKs, monitoring and revocation. |
| WooCommerce and WordPress (#729, #646, #654) | Integration requirements and security boundaries are documented. | Complete tenant/store binding, authenticated APIs, durable inbox/outbox, idempotency, privacy/consent/audit, packaging and supported-version runtime tests. |
| MAC/MAD and deployment (#110, #3, #4) | Requirements and candidate evidence exist; canonical live vault and provider-adapter runtime are not verified. | Recover MAC/MAD source; implement provider-independent registry, vault references, write-only provisioning, adapters, dry-run, env sync, release/rollback and demo-data lifecycle; never store secret values in Git. |
| Shared agent and Telegram (#90, #103) | Bot identity and least-privilege requirements are recorded; no secret provisioning or webhook activation is verified. | Complete MAC vault prerequisite, authenticated write-only secret setup, webhook header validation, deduplication, rate limits, human approval and staging E2E. |
| Monetization and global diligence (#911) | FMP safe foundations and preliminary Spain/EU/Nigeria desk research are recorded; no live ledger or payout capability is claimed. | Country-by-country legal/tax and regulatory diligence, competitor/WTP research, 36-month model, funder pipeline, Sharia/instrument review and provider due diligence. No member-data monetization or payouts before full controls and approvals. |

## Open pull-request handling

The live open-PR search returned:
- #907: Round664 documentation checkpoint; its base predates the latest canonical changes and should be reconciled before any merge.
- #149: Round221 CSRF recovery evidence; draft, with repository-artifact hash mismatch documented.
- #60: Round131 audit-lineage reconciliation evidence; draft.
- #59: Round130 durable audit-intent candidate; draft and explicitly partial.
- #43: Round29 partial source evidence; draft and missing its complete parent/source chain.
- #37: transactional audit/outbox design candidate; draft and documentation-only.

Do not merge these recovery/evidence drafts as canonical application source. Re-fetch exact bytes, verify parent hashes and replay requirements before any promotion.

## Verified changes since prior checkpoint

- PR #915 merged as `26e1d3df0c648aed06541e8ffd945d91d87a254a`.
- Exact-head and post-merge cross-border policy, tenant-query-safety, frontend build/tests and recovery-governance checks passed for PR #915.
- Issue #453 remains open because registry services, approval/revocation workflow, workers and universal egress enforcement are not implemented.
- Issue #420 remains open because the reviewer identity policy is not yet wired into authenticated backend handlers or durable workflows.
- Main's push-triggered recovery governance run 52390778483 completed successfully at the starting commit.

## Global release gates

Production remains **NO-GO**. No live deployment, MongoDB migration, Telegram activation, MAC vault write, external processor transfer or payout is authorized by this checkpoint.

Required before production:
1. Verified full-source provenance and reviewed canonical integration.
2. Reproducible dependency installation, full typecheck/build and authenticated server bootstrap.
3. Tenant-isolation, authorization, privacy, consent and independent-review tests.
4. Durable transactional audit/outbox and recovery/failure-injection tests.
5. MongoDB replica-set, authenticated API and browser E2E acceptance.
6. Cross-border egress coverage, processor contracts and counsel-reviewed jurisdiction settings.
7. Secret-vault provisioning, rotation/revocation, environment sync and provider adapter acceptance.
8. Staging acceptance, monitoring, backups, restore drills and rollback.
9. Repository-admin branch protection/ruleset on `main`.

## Operating rule

Continue independent, bounded work in parallel where source lineage and prerequisites permit. Record exact commits, artifacts, tests and blockers. Do not mark a module operational based on a policy helper, frontend preview, candidate report or documentation alone. Never commit secret values or personal member data.
