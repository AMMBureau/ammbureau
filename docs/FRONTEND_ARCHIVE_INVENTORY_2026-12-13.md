# AMMB Frontend Recovery Inventory — 2026-12-13

## Scope and method
Inspected the 85 nested ZIP archives in `AMMB_autonomous_finished_deliverables_2026-12-02_COMPLETE.zip`. Identified candidate frontend entry files and compared SHA-256 hashes across the archived full-project rounds. This is an archive inventory, not proof that any candidate is canonical or deployable.

## Findings
- 85 nested ZIP archives were present in the handoff.
- 73 archives contained a `src/App.tsx` candidate.
- The latest full-project archive in this handoff is `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip` (244 entries).
- Its `AMMBureau_app/src/App.tsx` is 101,960 bytes, SHA-256 `e55c5dd16207d0d931abd635fd2d25c27200d5b0d79a2bb7a682205dafa82c3f`.
- Full-project rounds 10–20 carry the same App.tsx hash. This indicates no App.tsx evolution across those rounds, although other files and tests may have changed.
- Iteration16 is a distinct candidate: 80,969-byte App.tsx, SHA-256 `50351a39d68451efea83a5696edf5a0c8dd45ef45cf1e2fb0e32ab189d6afc6`.
- Round23 patch manifest was separately inspected: its three declared files are `.env.example`, `package.json`, and `scripts/erasure-env-config-tests.mjs`; it does not modify React/TSX frontend source. Its App.tsx hash matches Round20.
- Round23 offline suite previously reproduced as 246 passed, 0 failed, 0 skipped. This does not establish a successful TypeScript/Vite build, browser E2E, live API/database integration, or production acceptance.

## Frontend candidate structure observed in Round20
- `src/App.tsx`, `src/main.tsx`, `src/styles.css`, `src/styles/tokens.css`
- `src/lib/api.ts`, `src/lib/apiPathSafety.mjs`, `src/lib/apiPathSafety.d.mts`, `src/lib/tenant.ts`
- `src/components/EmptyState.tsx`, `src/components/StatCard.tsx`, `src/components/StatusBadge.tsx`
- `src/App.tsx` includes the previously identified page branches: audit, chapters, discovery, events, introductions, MAC, MAD, moderation, overview, platform, profile, reports, services, verification, and Wali.

## Integration and operational risks
1. The archive is a historical candidate bundle. Do not overlay it onto `main` without complete lineage reconciliation against every subsequent patch, current API routes/contracts, permissions, tenant boundaries, security middleware, and deployment configuration.
2. The candidate's tenant helper reads a tenant slug from browser localStorage and sends it as `X-AMMB-Tenant`. The server must independently authenticate and authorize tenant membership; a client-provided header or localStorage value is not an authorization boundary.
3. The package declares Vite/TypeScript and extensive offline contract tests. Dependency installation, lockfile integrity, TS/Vite compilation, responsive browser behavior, accessibility, and live integration must each be verified independently.
4. Candidate-local offline contract tests are not frontend browser tests and are not production evidence.
5. Production remains NO-GO until source is integrated through review, reproducible build and browser tests pass, live tenant/auth/security/privacy/payment/notification workflows are verified, and deployment/monitoring/backup gates pass.

## Next integration sequence
- Freeze and checksum all recovered candidate archives and manifests.
- Compare every source snapshot and patch manifest to establish a complete ordered lineage; identify files changed after Round20 outside the outer handoff.
- Map all 97 requirements and 26 workstreams to concrete frontend routes/components, API contracts, permissions, tests, and evidence.
- Reconcile the chosen candidate against canonical `main` and current backend contracts; do not assume the largest App.tsx is authoritative.
- Integrate only reviewed, independently testable slices; run offline tests, TS/Vite build, browser E2E, accessibility, security, tenant-boundary, and live integration gates.

## Cross-check against the live repository on 2026-12-13
The current `main` recursive Git tree was fetched after the archive scan:
- 220 tracked paths; the recursive tree was not truncated.
- No tracked paths under `src/`, `client/`, `apps/`, or `packages/`; therefore the canonical branch still has no integrated application frontend source.
- The repository does contain later frontend audit records, including `docs/ROUND181A_FRONTEND_CANDIDATE_MODULE_AUDIT_2026-12-11.md` and `docs/recovery/ROUND171_FRONTEND_READINESS_AUDIT_2026-12-11.md`.
- Round171 identifies a later Round170 candidate (ZIP SHA-256 `9f15551cffe2e1561c5b86a5cdac9f1fd782d88d76bac3a69c578ae7defcfa50`) with an App.tsx of 103,879 bytes and 15 page branches. It reports 260 offline tests passed, 0 failed, 0 skipped; runtime preflight 0/15 passed; Vite/TypeScript build blocked by missing `vite/client`; npm registry connection refused; no dependencies installed and no lockfile fabricated.
- Round181A explicitly records missing private messaging/media, no QR-based TOTP enrollment, monolithic App.tsx composition, incomplete route/deep-link behavior, unproven tenant switching protections, missing MAC/MAD failure states, incomplete accessibility/responsive/browser coverage, and privacy erasure execution not implemented.
- These later reports are static candidate audits. They do not supply integrated application source in `main` or prove that the candidate is production-ready.

## Updated disposition
The Round20/23 ZIP inventory is not the newest candidate evidence in the repository. The next source-recovery target must be the exact Round170 candidate identified by Round171, followed by verification of all Round171–181 patch lineage and any later source candidate. The historical ZIP bundle alone is insufficient to select the integration baseline.
