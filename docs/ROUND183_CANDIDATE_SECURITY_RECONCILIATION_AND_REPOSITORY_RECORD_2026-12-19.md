# Round183 — AMMB engineering record: candidate security reconciliation and repository continuity

**Date:** 2026-12-19  
**Repository:** `AMMBureau/ammbureau`  
**Base commit inspected for this record branch:** `5c4327648e97b3d3db4febf36afd2b49cc34f47d` (`main`)  
**Status:** evidence and candidate record only; the candidate source has not yet been integrated into the canonical application tree.

## Canonical-record requirement

AMMB project requirements, decisions, architecture, source lineage, implementation status, test evidence, blockers, recovery procedures and progress records belong in this repository. Chat conversations are not the project system of record. Never commit secrets, credentials, database URIs, private personal data, tokens, private keys or populated production configuration. Store secrets only in MAC's approved secret vault or an authorized external secret manager; document variable names, ownership and handling procedures only.

## Latest isolated candidate artifact

- File: `AMMB_round20_security_reconciliation_candidate_2026-12-19.zip`
- Size: 1,390,084 bytes.
- SHA-256: `cbd3715b7c634defd555a64e4427c8a150aeb7b7bfe84c609ca9cf3be3d95be1`.
- Companion checksum file: `AMMB_round20_security_reconciliation_candidate_2026-12-19.zip.sha256`.
- The ZIP and checksum file were present in the working runtime and SHA-256 was recalculated independently; the calculated ZIP digest matched the checksum file.
- The artifact is an isolated Round20-derived recovery candidate, not canonical `main`, not a release artifact and not a live deployment.
- The candidate archive is not attached to this documentation commit. The available GitHub file-writing connector accepts UTF-8 text, while the current local-to-GitHub binary transfer route is unavailable. Do not represent this record or checksum as proof that the ZIP has been uploaded to GitHub. Keep the local artifact until a verified binary transfer route is available.

## Security changes included in the isolated candidate

### Selective Round123/Iteration16 tenant hardening

The exact Round123 patch was inspected from `recovery/round118/ROUND123_ITERATION16_TENANT_HARDENING.patch` (blob SHA `65dd39c0e7a0cb53684dcebfe0845155a4bd283a`). Compatible controls were selectively ported into the Round20-derived candidate; Iteration16 was not overlaid wholesale.

- `server/tenantQuerySafety.mjs`: reject update operators that touch `tenantId`, `demoBatchId` or `isDemoData`, including nested dotted paths and `$rename` targets.
- `server/tenantContext.ts`: disable replacement updates on tenant-owned collections, because replacement writes can erase or overwrite server-owned tenant/demo metadata.
- Preserve existing Round20 tenant protections and workflows; this change is not evidence that every Iteration16 difference has been reconciled.
- Add regression coverage in `scripts/tenant-query-safety-tests.mjs` and update `scripts/demo-data-safety-tests.mjs` expectations.

### Test evidence

- Focused tenant-query safety tests: **11 passed**.
- Full `npm run test:offline`: **263 passed, 0 failed, 0 skipped**.
- A fresh extraction of the packaged candidate was independently tested: **263 passed, 0 failed, 0 skipped**.
- These are offline contract/security tests against the isolated candidate. They do not prove browser behavior, live MongoDB/API behavior, production build success, complete security assurance or deployment readiness.

## Build and environment blockers

- `npm run build` remains blocked with TypeScript `TS2688`: cannot find type definition file for `vite/client`.
- Dependencies were not successfully installed; the environment had previously reported npm registry DNS/connectivity failures.
- No fake lockfile, fake `vite/client` declaration, or placeholder dependency shim was created.
- Reproducible dependency installation, typecheck, Vite production build, live API/database tests and browser E2E remain outstanding.
- No production deployment or production data change was performed.

## Frontend source-control audit — Round182

Recursive GitHub tree/blob inspection compared:

- `frontend/round23-operationalisation-2026-12-13`
- `frontend/recovery-integration-bootstrap`
- `frontend/round165-source-comparison`

All three branches contain the same frontend file blob hashes. In particular, `frontend/src/App.tsx` is 9,483 bytes (blob SHA `c9b31b516c5ed62df31b00362b233acf8b87b585`). This is the preview/foundation shell, not the recovered full Round23 application. The recovered Round23 candidate's `src/App.tsx` is approximately 102 KB and is accompanied by Express/Mongoose server source, API/tenant helpers, models, scripts and deployment configuration.

Round182 was committed as `docs/ROUND182_GITHUB_FRONTEND_BRANCH_CONTENT_AUDIT_2026-12-19.md` on `frontend/round23-operationalisation-2026-12-13`, commit `9c3b27b422651b9bf93856343c258f92b44523f7`. It was fetched back and verified; resulting file blob SHA `dc2d9edb3bf4f30865bac742bb89344787de6f9c`.

PR #85 remains a draft foundation/preview PR. Its body was updated to state explicitly that it is not the full recovered application. PR #85 must not be merged or described as whole-project frontend integration.

## GitHub tracking updates

- Issue #91 received the Round182 branch-content audit and the Round20 candidate security/test/checksum update.
- Issue #54 received the selective Round123 tenant-hardening update and test evidence.
- PR #85 remains draft and has the explicit preview-shell distinction.
- PR #109 remains draft architecture/recovery evidence for MAC's provider-independent deployment control plane.

## Outstanding work — mandatory gates

1. Establish a verified binary transfer path for the full candidate ZIP; create a dedicated application integration branch only when the complete source can be transferred and verified. Fetch the transferred artifact back and compare SHA-256 before use.
2. Complete semantic review of divergent Round20/Iteration16 files; do not blindly overlay snapshots or patches. Preserve MFA, moderation, authorization, privacy, audit, worker and notification behavior.
3. Recover missing historical payloads (including the exact Round30 archive and Round24–30 / Round72–76 patch chains) or record each as unavailable; never reconstruct missing bytes and label them original.
4. Complete the 97-requirement × 26-workstream traceability register with source paths, ownership, permissions, API contracts, tests and acceptance evidence.
5. Restore dependency installation from a trusted reachable registry; generate a genuine lockfile; pass typecheck and production build on the exact integration commit.
6. Complete disposable MongoDB/API migrations and integration tests, tenant-boundary negative tests, authentication/MFA/session tests, audit/outbox failure injection, moderation/evidence and privacy/erasure lifecycle tests.
7. Complete accessible responsive browser E2E across all roles and all routes, including success, empty, loading, error, forbidden, stale-session and tenant-mismatch states.
8. Implement and verify MAC secret vault, environment registry, provider-independent deployment plan, provider capability adapters, approvals, release orchestration, rollback, backup and restore. Keep bootstrap credentials outside the vault they unlock.
9. Verify Vercel, Namecheap and Bluehost adapters against their actual distinct capabilities; do not assume registrar/DNS and compute/hosting are interchangeable.
10. Verify the complete autonomous agent lifecycle with authenticated identity, scoped tool permissions, tenant isolation, consent, audit, escalation, revocation and runtime monitoring.
11. Keep production **NO-GO** until all applicable build, runtime, security, privacy, backup/restore, monitoring, deployment and release gates pass.

## Status semantics

Do not collapse these into one status: **recovered candidate**, **integrated into canonical source**, **dependency-installed**, **built**, **runtime-tested**, **staging-verified**, and **production-operational**. A pass at one level does not imply the next.

## Release decision

**Production: NO-GO.** The offline candidate suite passes, but the complete source is not integrated into canonical `main`; dependency installation/build and live authenticated runtime acceptance remain unverified. No secrets or credentials are recorded in this document.