# Round237 — live repository re-audit and safe continuation

Date: 2026-12-19
Repository: AMMBureau/ammbureau
Canonical main observed: 0ba4dbfc1017b4c593aa6847227a46182d85e7e8
Previous parent: 154a47b6dae736fbdee391727caf23bc68dec716

## Scope and method

Re-read the live repository metadata, main branch commit, recursive Git tree, latest commits, frontend package/configuration, engineering continuity record, open pull requests, PR #169 head, issue #160 and push-triggered workflow runs. This report distinguishes canonical repository facts from isolated recovery-candidate results.

## Current canonical state

- Main is at `0ba4dbfc1017b4c593aa6847227a46182d85e7e8`; recursive tree contains 429 entries and was not truncated.
- Root paths include `.github/`, `docs/`, `frontend/`, `recovery/`, `scripts/` and `server/`.
- Canonical frontend workspace includes `frontend/package.json`, `frontend/package-lock.json` (confirmed in README), `frontend/tsconfig.json`, `frontend/vite.config.ts` and `frontend/src/App.tsx`.
- Frontend package is a React 19 / Vite 6 preview workspace with build, preview and Node test scripts. Its build scope is the preview package only.
- Root `package.json`, root lockfile, root TypeScript configuration, complete root product frontend and complete `server/index.ts` application bootstrap/routes/services/workers remain absent.
- The frontend preview is not a complete authenticated AMMB product and does not establish operational member discovery, Wali workflows, moderation, MAC/MAD, Telegram or autonomous-agent lifecycle.

## Latest CI evidence

- Push-triggered recovery governance for main commit `0ba4dbf`: run [50470967216](https://github.com/AMMBureau/ammbureau/actions/runs/50470967216) completed successfully.
- This is governance/documentation validation; it is not a full application build, authenticated runtime or production deployment test.
- The earlier Round236 independent recovery-candidate checks remain candidate-only: 616 offline tests passed across Round20, Round23 and Iteration16; all three candidate builds were blocked by missing `vite/client` definitions before application compilation.

## Open pull-request audit

Six PRs are open and all are drafts at the time of this audit:

| PR | Scope | Disposition |
|---|---|---|
| #169 | Round234 documentation register | Keep draft: its base snapshot is stale and its text says Discover has 195 records, superseded by merged PR #170's 249 assigned ISO 3166-1 entries. |
| #149 | Round221 CSRF patch evidence | Hold: repository patch bytes still fail the previously documented exact-identity comparison. |
| #60 | Round131 audit-lineage evidence | Keep draft: partial evidence, not a complete replayable source integration. |
| #59 | Round130 audit-intent candidate | Keep draft: partial candidate evidence. |
| #43 | Round29 source files | Keep draft: explicitly incomplete source evidence. |
| #37 | Audit-integrity transactional outbox design | Keep draft: design proposal, not accepted implementation. |

No open PR was promoted or merged in this pass because none met the complete final-head, freshness, source-integrity and merge-readiness gates. PR #169's governance workflow succeeded, but its stale factual baseline means it is not ready to merge unchanged.

## Recovery and reconciliation disposition

- PR #170's global geography improvement is already merged; 249 assigned ISO 3166-1 alpha-2 entries are now the canonical Discover dataset.
- Round20, Round23 and Iteration16 remain distinct source lineages. The independent path comparison still records 66 byte-divergent shared paths, 119 Round20-only paths and 49 Iteration16-only paths.
- No whole-tree overlay is safe. Continue per-file semantic reconciliation with exact provenance and security regression evidence.
- PR #149 must remain blocked until the exact replay-tested patch bytes are restored, fetched back, hash-verified and replayed against the declared exact parent.
- Issue #160 remains open: later source payload recovery, semantic reconciliation, integration, clean install/build and authenticated staging acceptance are outstanding.

## Next execution order

1. Preserve and independently verify every later-round payload and patch before replay.
2. Complete a path-by-path decision register for all shared divergent and one-sided files, prioritizing auth/session/MFA, tenant scope, CSRF/proxy trust/rate limits, privacy/erasure, moderation, audit/outbox, demo-data ownership and MAC/MAD.
3. Build a dedicated integration branch from one coherent verified source lineage; transfer the matching frontend/backend/API/migrations/scripts together and verify every committed file hash.
4. Restore the authentic root dependency manifest and generate a real lockfile using a reachable approved registry. Do not fabricate manifests, lockfiles or type shims.
5. Pass fresh-checkout install, typecheck, production build, disposable MongoDB/API security tests and authenticated browser E2E before release consideration.
6. Continue MAC provider/vault/release orchestration, secure Telegram provisioning and autonomous-agent lifecycle behind the authenticated runtime and security gates.

## Release decision

**Production remains NO-GO.** No live authenticated deployment, production provisioning, or complete application integration is claimed by this audit.
