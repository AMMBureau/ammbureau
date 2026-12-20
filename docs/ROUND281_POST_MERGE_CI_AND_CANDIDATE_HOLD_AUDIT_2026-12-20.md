# Round281 — post-merge CI and recovery-candidate hold audit

**Date:** 20 December 2026  
**Repository:** AMMBureau/ammbureau  
**Audited main commit:** `0e2ec1ef955166560f383ce519f2334e6eb36f21` (Round280 / PR #216 merge)

## Round280 merge verification

- PR [#216](https://github.com/AMMBureau/ammbureau/pull/216) merged successfully into `main` at the audited commit above.
- PR-head workflow run [50600738255](https://github.com/AMMBureau/ammbureau/actions/runs/50600738255) completed successfully:
  - Tenant isolation and privacy contract tests.
  - Recovery documentation invariants.
- Post-merge push workflow run [50601379995](https://github.com/AMMBureau/ammbureau/actions/runs/50601379995) completed successfully for AMMB recovery governance.
- These checks validate the selected contract tests and repository governance. They do not prove full application integration, authenticated runtime, or production readiness.

## Open recovery-candidate disposition

A fresh open-PR search returned five candidates:

| PR | Scope | Disposition |
|---|---|---|
| [#37](https://github.com/AMMBureau/ammbureau/pull/37) | Audit-integrity transactional outbox design | Draft, documentation-only; no application implementation to promote. |
| [#43](https://github.com/AMMBureau/ammbureau/pull/43) | Two Round29 source fragments | Draft, incomplete 2/8 manifest files; missing Round28 parent and required source dependency. |
| [#59](https://github.com/AMMBureau/ammbureau/pull/59) | Round130 durable audit-intent candidate | Draft, partial workflow coverage; no atomic business-mutation/outbox completion or full audit migration. |
| [#60](https://github.com/AMMBureau/ammbureau/pull/60) | Round131 audit-lineage reconciliation | Draft, documentation/evidence only; Round97/98/129/130 payload lineage remains unresolved. |
| [#149](https://github.com/AMMBureau/ammbureau/pull/149) | Round221 Express CSRF middleware patch | Draft; exact patch artifact identity still fails independent verification. |

No candidate meets the evidence and completeness bar for automatic application-source promotion. Preserve all drafts and lineage; do not cherry-pick fragments or merge documentation-only evidence as product implementation.

## Round221 patch integrity — current exact finding

Fresh PR #149 metadata and branch discussion still identify the stored artifact as inconsistent with the independently replay-tested local patch. The PR body currently claims local patch Git blob `71b629fb60e8865fc06ea11b45b5f8a6fcd76503`; the latest fetched branch file was previously observed as Git blob `8457dd6245cc83f4dc0ba41081559fdc237c2e85` (6,724 returned bytes). Its own correction history contains several superseded hashes, so no hash should be treated as resolved by documentation alone.

**Hold:** do not merge or cherry-pick PR #149. Resolution requires recovery of the exact independently replay-tested source bytes, exact SHA-256 and Git blob recomputation after upload, then clean sequential replay of Round219 followed by Round221 on a fresh extraction of the exact Round23 parent, four-path byte comparison, and focused/full offline reruns. The exact local replay-tested patch is not present in the currently mounted working files; it must not be reconstructed from report text.

## Current implementation boundary

- Canonical `main` includes a buildable frontend preview workspace, a 249-entry assigned ISO 3166-1 alpha-2 country catalogue, selected tenant/privacy server foundations and focused tests.
- Discover country selections remain browser-preview state; they are not persisted to authenticated member profiles or applied to live server discovery.
- The repository still lacks the complete integrated authenticated frontend/backend, root dependency graph and full server bootstrap/routes/services/workers.
- Historical Round68 322-file archive target and distinct Round129–131, Round161–163 and Round72–76 payload recovery remain open.
- Round20/Round23/Iteration16 reconciliation remains per-path work; the 66 divergent shared paths must not be wholesale overlaid.
- Full build, disposable MongoDB/API, authenticated browser E2E, transactional audit/outbox, MFA/session, privacy erasure, moderation/evidence, notifications, autonomous-agent lifecycle, MAC/MAD and provider deployment acceptance remain release gates.

## Next safe execution order

1. Recover exact missing archives and patch payloads; hash and validate before replay.
2. Produce a per-path keep/port/adapt/reject reconciliation for divergent source snapshots, with tests and provenance.
3. Reconstruct the complete application on a dedicated integration branch using authentic manifests and lockfiles.
4. Build and run the complete authenticated frontend/API against disposable MongoDB; test tenant isolation and all critical security/privacy workflows.
5. Wire Discover preferences to consent-aware authenticated APIs and server-derived tenant/chapter scope.
6. Complete autonomous-agent lifecycle and MAC/MAD deployment control-plane acceptance in authenticated staging.
7. Verify backups, restore, rollback, branch protection and required checks before release.

## Release decision

**PRODUCTION: NO-GO.** Round280 merge and its passing checks are recorded accurately, but no production requirements are certified by this audit. Keep the 97-requirement register at **0/97 production-certified** until evidence exists for complete end-to-end acceptance.

Never commit credentials, private member data, database connection strings or secret values.
