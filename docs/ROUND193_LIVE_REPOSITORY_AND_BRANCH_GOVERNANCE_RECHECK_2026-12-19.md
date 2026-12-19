# Round193 — live default-branch and open-PR governance recheck (19 December 2026)

## Current canonical state

- Default branch: `main`
- Current main SHA: `3db1f87143bbddb981ba8ea3aa5c28d07c651578`
- Latest commit: `docs: synchronize README and recovery status with current main`
- Current tree: 386 entries; tree response was not truncated.
- Main's latest recovery-governance push run `50430810082` completed successfully.
- Main contains the isolated preview workspace (`frontend/package.json`, `frontend/package-lock.json`, `frontend/src/App.tsx`) and partial backend model/security primitives.
- Main still does not contain the full product root `package.json`, root `tsconfig.json`, full product `src/App.tsx`, or full backend `server/index.ts` bootstrap. The 386-entry tree contains 26 model files plus a small set of helper files, not a complete backend service.

## Source-candidate branch check

- The branch `recovery/round20-source-candidate` at `d60ee2a0ea5d5058231419995c8c418e0f26f759` contains 157 Git tree entries but no `package.json`, `src/App.tsx`, or `server/index.ts`. It is not a full application-source branch.
- The branch `frontend/round23-product-source-candidate` currently points to the same commit as `main`; it is not a separate recovered product-source import.
- Therefore neither branch establishes that the complete recovered application has been uploaded to GitHub.

## Open pull-request audit

Four PRs remain open and are explicitly draft/evidence/design-only:
- #60 — Round131 audit-integrity source-lineage reconciliation (documentation/evidence).
- #59 — Round130 durable audit-intent candidate (partial, with declared unmigrated audit call sites).
- #43 — two Round29 files preserved under recovery-only paths; parent archive and six changed files missing.
- #37 — audit-integrity transactional-outbox design only.

None is an eligible complete application integration PR. Do not mark ready or merge these drafts merely to reduce backlog.

## Default-branch protection

- The branches API reports `main.protected=false`.
- A direct read of `/branches/main/protection` returned HTTP 403 `Resource not accessible by integration`. The connected GitHub integration therefore cannot inspect or configure the detailed protection settings.
- Issue #1 remains an administrator action: configure a repository ruleset/branch protection requiring PR review, conversation resolution, recovery governance and (after full source import) application build/security checks; block force-push and deletion.

## Current release boundary

The preview package build is independently verified by PR #120. The main recovery-governance run is green. These do not verify full app dependency installation/build, authenticated API runtime, MongoDB, browser E2E, cross-tenant enforcement in a live service, MAC vault/provider provisioning, agent lifecycle, backup/restore or production deployment.

**Production remains NO-GO.** The next P0 is to transfer the complete reconciled source tree from the verified archives into a dedicated branch with a full path/hash manifest, fetch it back for byte verification, and then build/test the actual application. No source transfer is claimed in this record.
