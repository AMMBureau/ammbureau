# AMMB Whole-Project Frontend Branch Inventory
> Historical branch inventory as of 18 December 2026. PR statuses changed on 19 December: #87, #113, #114, #117 and #120 were merged; #88, #85, #96, #109 and #111 were closed as superseded. Do not treat the PR-status table below as current.


Date: 2026-12-18  
Repository: https://github.com/AMMBureau/ammbureau  
Working branch: work/whole-project-operationalisation-2026-12-16  
Status: source inventory and integration gate; not an application release.

## Executive status

The repository contains useful but separate frontend and backend candidate work. It does not yet contain a reconciled complete application on canonical main. No clean dependency installation, production build, authenticated live deployment, or full ecosystem lifecycle acceptance is established. Production remains **NO-GO**.

## Current open candidate PRs

| PR | Branch | Candidate contribution | Current disposition |
|---|---|---|---|
| #85 | frontend/recovery-integration-bootstrap | Isolated React/Vite frontend shell, initial navigation and preview UI, research/readiness records | Draft; foundation only; not the recovered complete product frontend |
| #96 | frontend/p0-hash-routing-2026-12-13 | Hash-route parsing, navigation tests, accessibility contract tests, shell refinements | Draft; not integrated |
| #87 | backend/p0-tenant-query-guard-main | Tenant query-safety middleware, tenant-owned model registrations, focused tests and workflow | Draft; backend security candidate, not a complete API/runtime |
| #88 | backend/p0-member-discovery-privacy | Member discovery field visibility/projection, validation and privacy tests; based on #87 | Draft; not integrated |
| #99 | recovery/round68-candidate-intake-2026-12-15 | Round68 archive metadata and integration gates | Draft; documentation/intake only; does not contain the 322-file archive |
| #100 | work/whole-project-operationalisation-2026-12-16 | Whole-project execution plan, live readiness recheck, frontend acceptance matrix | Draft; documentation only |

The candidate branches have different bases and incomplete acceptance. Do not merge them as if their combined contents were the complete application. Do not promote the preview shell as a replacement for the recovered Round20/Iteration16 product frontend.

## Source lineage and missing input

The controlled local recovery set includes the preserved Round20 and Iteration16 archives and the Round23 candidate. The Round23 archive SHA-256 is:

`84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`

The exact Round68 archive expected by PR #99 is:

- Filename: `AMMB_Round68_Tenant_Lifecycle_Confirmation_2026-12-15.zip`
- SHA-256: `6c8f5c590530de712af8a65976239d2bee12c3a19946a701eb2e8a0961774ad4`
- Claimed inventory: 322 files

That exact archive was not found in the inspected Library listing/searches. The intake PR contains the metadata, not the payload. Without the bytes, Round68 cannot be checksummed, inventoried, replayed, or reconciled. Do not substitute a different Round68 report/archive.

## Verified technical gates

| Gate | Current evidence | Status |
|---|---|---|
| Canonical application source | main previously rechecked at 231 tree entries; no integrated src/, server/, client/, api/, apps/, packages/, root package.json, lockfile, Vite config or TS app config | Blocked |
| Complete product frontend | Round20/Iteration16 recovered monolithic React candidates; PR #85/#96 are only an isolated shell and routing/accessibility test additions | Not integrated |
| Source reconciliation | Round20/Round23/Iteration16 diverge; targeted security changes require lineage-aware replay; Round68 payload absent | Blocked |
| Dependency installation | npm registry DNS/connection refusal recorded; no authentic lockfile | Blocked |
| Production build | Candidate build failed on missing vite/client types/tooling | Blocked |
| Offline tests | Round23 candidate previously reported 246 passed, 0 failed, 0 skipped for that specific snapshot | Candidate-only pass; not build/runtime acceptance |
| Runtime preflight | Round23 candidate previously reported 0/15 passed, 15 blocked | Blocked |
| Authenticated API/database | No live database-backed E2E proof | Unverified |
| Tenant/chapter isolation | Middleware and model-registration candidate tests exist in PR #87/#88; runtime adversarial verification absent | Partial candidate |
| Privacy and erasure | Discovery projection candidate exists; complete erasure executor and end-to-end lifecycle remain unverified | Partial |
| Messaging/media | Full private messaging/media runtime not implemented/verified | Not operational |
| MAC/MAD and demo lifecycle | UI/workflow scope identified; end-to-end guarded provider and demo lifecycle not verified | Not operational |
| Autonomous agent | Agent lifecycle issue remains open; live authenticated tool/approval/memory/handoff/cost controls not verified | Not operational |
| Deployment/rollback/restore | No authenticated staging acceptance or provider rollback/backup/restore proof | Unverified |

Test counts above are tied to the named Round23 snapshot and must not be mixed with counts from other candidate snapshots.

## Required execution sequence

1. Obtain the exact Round68 archive and verify its SHA-256 before extraction.
2. Generate immutable file manifests and hashes for Round20, Iteration16, Round23, Round68, and each later security patch.
3. Build a path-level three-way/multi-way reconciliation ledger. Resolve each divergent file explicitly; never blind-overlay archives.
4. Establish a dedicated application integration branch with the complete recovered React application, server/API entrypoints, schemas, middleware, models, and tests.
5. Preserve and replay tenant isolation, discovery privacy, auth/session, audit integrity, consent, erasure, and demo lifecycle controls with focused regression tests.
6. Restore dependency installation from an authentic manifest/lockfile; do not fabricate lock data. Run typecheck, production build, and the complete offline/contract suite.
7. Bring up a disposable database and API; run authenticated browser E2E for every role and tenant/chapter boundary, including negative cross-tenant cases.
8. Complete member/Wali/matchmaker/counselor/chapter/admin/platform-admin, moderation, verification, messaging/media, services, events, billing, notification, MAC/MAD, audit, support, and autonomous-agent journeys.
9. Verify privacy exports/deletion/retention, encrypted evidence, demo enable/disable/hide/delete, accessibility, localization/RTL, responsive/mobile and low-bandwidth states.
10. Deploy to authenticated staging; verify secrets through MAC/secret vault, provider configuration, health checks, logs, backups, restore, rollback and incident controls.
11. Keep production NO-GO until every applicable acceptance gate is evidenced and reviewed.

## Explicit non-claims

- No claim that PR #85 is the complete frontend.
- No claim that PR #87/#88 provide a complete live backend.
- No claim that offline candidate tests establish a production build or runtime.
- No claim that the Round68 payload is present.
- No claim that a live authenticated deployment or full ecosystem lifecycle has passed.
