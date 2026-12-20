# Round283 — Discover session preferences and release boundary

**Date:** 20 December 2026  
**Repository:** AMMBureau/ammbureau  
**Audited main commit:** `bc43531c34128e83b76d005ab99f37b15f46f4ad` (PR #219 merge)

## Verified frontend change

PR [#219](https://github.com/AMMBureau/ammbureau/pull/219) merged the Discover country preference session-persistence improvement.

- Uses tab-scoped `sessionStorage`; preferences survive reloads in the same browser tab session.
- Accepts only known assigned ISO 3166-1 alpha-2 codes; de-duplicates and sorts stored values.
- Corrupt, unavailable or throwing storage falls back safely to unrestricted selection.
- Empty selections are stored as an explicit unrestricted state.
- The UI clearly states that preferences are not saved to a member profile and do not filter live discovery.

### PR-head verification

The following PR-head workflows completed successfully for `dd2ada55c1ef44909f1fdf30552ce7c86e4baed4`:

| Workflow | Run | Result |
|---|---:|---|
| Frontend navigation tests | 50602547316 | PASS |
| Frontend build and tests | 50602547367 | PASS |
| Recovery governance | 50602547333 | PASS |

The frontend build workflow confirmed lockfile installation, TypeScript/Vite build and frontend contract tests. Navigation tests and tenant/privacy/recovery governance checks also passed.

A subsequent post-merge push workflow lookup found and verified these completed runs for merge commit `bc43531c34128e83b76d005ab99f37b15f46f4ad`:

| Workflow | Run | Result |
|---|---:|---|
| Frontend build and tests | [50602590473](https://github.com/AMMBureau/ammbureau/actions/runs/50602590473) | PASS |
| Recovery governance | [50602590434](https://github.com/AMMBureau/ammbureau/actions/runs/50602590434) | PASS |

The frontend job confirms committed-lockfile installation, TypeScript/Vite production build and frontend contract tests all passed after merge. This is stronger than the earlier pre-run lookup, which returned no push runs. It still does not establish authenticated runtime, live API/database, browser E2E or production acceptance.

## Scope boundary — not backend integration

This change improves the browser preview only. It does not:
- persist preferences to authenticated member profiles;
- provide consent-aware preference APIs;
- enforce discovery filters in server queries;
- derive or authorize tenant/chapter scope;
- add cross-device preference synchronization.

Those require authenticated identity, consent policy, API validation, tenant-scoped persistence, server-side query integration and end-to-end authorization tests.

## Remaining P0/P1 engineering gates

1. Recover exact historical payloads: distinct Round68 322-file archive; Round129–131, Round161–163 and Round72–76 source patches. Never substitute reports or partial fragments for exact bytes.
2. Complete semantic reconciliation of Round20/Round23/Iteration16 and later security changes. Record keep/port/adapt/reject decisions for 66 divergent shared paths and 49 Iteration16-only paths.
3. Recover and independently verify the exact Round221 patch bytes. PR #149 remains held because the repository artifact Git blob does not match the locally replay-tested patch blob.
4. Integrate the complete authenticated frontend and backend from verified source lineage; the preview workspace is not the whole product.
5. Establish the canonical root dependency graph and reproducible full build, including server bootstrap, routes, services and workers.
6. Verify authenticated workflows against disposable MongoDB and browser automation: tenant isolation, consent, MFA/session revocation, audit/outbox atomicity, erasure, moderation/evidence, notifications and Wali/introductions.
7. Complete autonomous-agent lifecycle and MAC/MAD deployment control-plane behavior in authenticated staging, including secret-vault integration, provider adapters, environment sync, release orchestration, rollback and backup/restore.

## Release decision

**PRODUCTION: NO-GO.** PR #219 is a verified preview enhancement, not production certification. The 97-requirement register remains **0/97 production-certified** pending full authenticated end-to-end evidence.

Never commit credentials, private member data, database connection strings or secret values.
