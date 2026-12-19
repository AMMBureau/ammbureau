# Round185–205 frontend and MAC candidate evidence import — 19 December 2026

**Source:** PR [#89](https://github.com/AMMBureau/ammbureau/pull/89), branch audit/whole-frontend-operationalisation-2026-12-12, head 177a8f30625d174b67710649a3578236456dff53.  
**Imported files:** 47 historical documents, evidence JSON/checksum files and one candidate-only contract-test script.  
**Scope:** evidence preservation only; no application source snapshot or runtime capability is imported.

## Preserved evidence

The import preserves the historical Round185–Round205 candidate workstream, including:
- MAC navigation role-boundary patch replay report and evidence.
- Frontend route-state authorization guard and evidence.
- Regional chapter workspace create flow and evidence.
- Accessible chapter states and keyboard/mobile navigation work.
- Notification read idempotency, inbox serialization, refresh serialization and preference-write serialization.
- Consent-write serialization.
- Notifications workspace candidate implementation report.
- Frontend workspace role/access guards and role-change navigation reset.
- Button submission safety.
- MAC capability inventory and navigation operationalisation reports.
- Whole-frontend operationalisation audit and checksums.
- Candidate-only accessible chapter state contract test.

A machine-readable import manifest records all 47 exact repository paths, source blob SHAs, file modes and sizes.

## Historical candidate validation — not canonical build evidence

The source PR records a Round23-derived candidate with a sequence of offline candidate test results (including 247/247 after the Round185 MAC navigation role-boundary port and later reports through Round205). Those results belong to the isolated recovery candidate only. The original source candidate and the later per-round source patches are not included as application source by this documentation/evidence import.

The candidate build at that time remained blocked by missing vite/client type definitions; runtime preflight was 0/15. No browser E2E, live API/MongoDB, authenticated staging or production deployment was claimed.

## Current repository boundary

Since the historical PR #89 reports were authored, canonical main has received:
- PR #87 tenant-isolation source foundation.
- PR #114 member-discovery privacy primitives.
- PR #117 preview frontend shell and navigation.
- PR #120 frontend lockfile, npm-ci, TypeScript/Vite build workflow and local system-font privacy improvement.
- PR #126 fail-closed member profile visibility hardening.

These integrations do not constitute the recovered complete product frontend or backend. The preview shell is not authenticated product functionality. The imported Round185–205 reports remain candidate-only evidence and do not imply their candidate source patches were merged.

## Required next work

1. Recover exact Round185–205 source patch payloads and verify parent hashes; reports/checksums are not substitute source payloads.
2. Reconcile all source deltas against Round20/Round23/Iteration16 and subsequent tenant/security/MAC changes before promotion.
3. Build the canonical frontend from the reconciled product source, not the preview shell.
4. Wire every workflow to authenticated APIs, server-derived tenant/chapter context, consent, audit/outbox and deny-by-default authorization.
5. Run clean full-project dependency installation/build, API/database tests, browser E2E, accessibility/localization and authenticated staging.
6. Keep production **NO-GO** until all gates pass.

