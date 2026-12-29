# Round686 — mobile focus containment and parallel audit-candidate review

Date: 29 December 2026  
Canonical repository: `AMMBureau/ammbureau`  
Base before implementation: `4369263af354d7230fa6ebbf9ab1dacdc813d6d5`

## Frontend accessibility change

PR #942 was merged as `5b50477333fb9f51eeb1388c1b828fdfcbb7e4df`.

The mobile navigation focus-containment selector now includes:
- enabled buttons, links and image-map areas;
- enabled inputs, selects and textareas;
- editable content;
- audio/video controls;
- summary elements and explicit non-negative tabindex targets.

The focus-cycle candidate list excludes non-rendered elements, disabled controls, and descendants of inert or aria-hidden containers. Regression assertions cover both the expanded selector and exclusions.

Exact PR-head checks passed:
- Frontend navigation unit tests.
- Frontend build.
- Tenant isolation and privacy contract tests.
- Round118/Round123 recovery artifact integrity.
- Recovery documentation invariants.

This is a focused improvement to the existing preview shell. It does not constitute browser E2E validation or complete frontend operationalization.

## Audit/outbox parallel review

Reviewed the current diffs for PRs #37, #59 and #60 and added findings to issue #32.

- PR #37 is design-only, based on an old commit, and contains no application implementation.
- PR #59 carries Round130 documentation and a manifest, not the candidate application source payload. Its own limitations record that the legacy audit helper still swallows persistence errors, only three workflows use intents, mutation and intent completion are not transactional, and no replica-set/crash-injection acceptance exists.
- PR #60 is documentation-only and records an unresolved Round98/Round130 source-generation conflict.
- These PRs remain draft/evidence-only and are not merge-ready. Do not close issue #32 on the basis of model regression guards or historical evidence.

The next valid implementation gate is recovery of exact parent source and patch bytes, followed by a source-backed mutation/call-site inventory, transaction/session propagation, durable worker semantics, and disposable MongoDB replica-set failure tests.

## Parallel programme state

All active issue scopes remain governed by their own acceptance criteria. Preview contracts and policy/model tests are not counted as authenticated runtime completion. Production remains **NO-GO** until complete source recovery, reproducible install/build, authenticated API/service composition, tenant-isolation tests, privacy and egress controls, browser E2E, live disposable database acceptance and staging operational checks pass.
