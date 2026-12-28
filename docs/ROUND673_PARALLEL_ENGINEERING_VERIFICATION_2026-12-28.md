# Round673 — Parallel engineering verification and continuation

Date: 2026-12-28  
Base: `main` at `0771bb2d140a185e9b49bc926d4d06912a7a877c`

## Verified since Round672

### Developer Platform redirect hardening (PR #920)
PR #920 merged at the base commit. The redirect policy now rejects any `@` delimiter in the URI authority, covering explicit empty user-info forms that JavaScript's URL parser exposes with empty username/password properties. Regression cases cover HTTPS empty-user, empty-user-and-password, password-only user-info, and sandbox-local HTTP empty-user forms.

Post-merge push workflows for the exact merge commit all completed successfully:
- AMMB frontend build and tests: run `52400589898`.
- Developer application registration policy: run `52400589930`.
- AMMB recovery governance checks: run `52400589867`.

Scope remains deliberately narrow: this validates redirect URIs in a non-persisted registration-draft policy. It does not implement authenticated registration, durable application lifecycle, credential issuance, MAC vault integration, rotation/revocation, or a production developer portal.

## Cross-workstream source review

Reviewed current `main` source and tests for:
- `server/crossBorderTransferAssessmentAdapter.mjs` and its tests.
- `server/erasurePlanPreviewPolicy.mjs` and its tests.

The cross-border adapter uses descriptor-based snapshots, rejects accessor-backed or unknown assessment fields, snapshots bounded onward-transfer arrays, validates nested consent evidence, and passes a frozen policy object to the authorization policy. These are adapter-level controls only; they do not establish an authenticated tenant-scoped assessment registry, atomic approval/revocation, expiry workers, or universal enforcement across every data egress path.

The erasure preview policy explicitly forbids claiming execution capability, timestamps, or receipts; validates bounded approval evidence and identity controls; and guards legacy query-update paths. Its current contract is preview-only. It does not provide authenticated independent reviewer enforcement, an erasure executor, legal-hold orchestration, backup propagation, or atomic audit coupling.

No speculative source patch was made in these two reviewed areas: the inspected invariants already have focused tests, and the remaining gaps are lifecycle/integration capabilities rather than a demonstrated defect in the reviewed functions.

## Parallel programme — current open tracks

1. **Canonical frontend and historical recovery** — reconcile authentic Round20 baseline with Iteration16 security and Round23 MFA/moderation; recover and hash-verify missing archives; no blind overlay. Frontend workspace and country selector exist, but full authenticated application integration and production build graph remain incomplete.
2. **Reproducible application build and server graph** — restore dependency installation, canonical package/build configuration, authenticated API/service graph, workers and runtime acceptance.
3. **Developer Platform** — move from draft policy to authenticated, persistent application lifecycle; sandbox; credential issuance/rotation/revocation via MAC vault; webhooks; SDKs, portal, quotas and monitoring.
4. **WooCommerce and WordPress** — tenant/store binding, MAC-managed credentials, durable webhook inbox/outbox, unique delivery constraints, replay/retry/dead-letter handling, downstream idempotency, supported WordPress/WooCommerce runtime matrix, packaging and accessibility acceptance.
5. **MAC/MAD** — recover source and implement provider-independent deployment registry, vault references, adapters, environment sync, dry-run and release orchestration. No secret values in source, docs or logs.
6. **Privacy/data rights** — authenticated independent review, legal holds, bounded erasure executor, atomic audit intent and backup propagation.
7. **Cross-border transfers** — authenticated tenant-scoped assessment CRUD/review/approval, separation of duties, atomic audited approval/revocation, expiry and revocation propagation, and universal egress enforcement.
8. **Audit/outbox** — transactional coupling to business mutations, failure injection, replica-set acceptance and privileged-write controls; model middleware alone is not database-level immutability.
9. **Shared agent and Telegram** — complete only after MAC vault provisioning, webhook authentication, replay defense, rotation/revocation and audit are implemented and staged.
10. **Member/community product** — complete profiles, discovery, introductions, Wali/family, verification, safety/moderation, chapters/events, messaging/media, notifications, billing/entitlements, accessibility and localization.
11. **FMP and global diligence** — continue jurisdiction-by-jurisdiction legal/tax, competitor pricing, willingness-to-pay, financial model, partner/funder pipeline and instrument/provider diligence. No solicitation or payout approval is implied.
12. **Repository governance** — protect `main` with required PR reviews/checks and force-push/deletion restrictions. Latest verified status remains unprotected; administrator-level permission is required.

## Release and evidence boundary

- A passing focused CI workflow is evidence for that workflow only, not whole-system readiness.
- Frontend CI is not authenticated backend acceptance or production readiness.
- No claim is made that live WordPress/WooCommerce, Telegram, MongoDB transactional outbox, MAC vault, or full member lifecycle was exercised in production.
- Production remains **NO-GO** until provenance, reproducible build, authenticated tenant-isolated runtime, privacy/security, transactional audit/outbox, staging, backup/restore and rollback gates all pass.
- Keep the canonical repository as the source of truth. Record secret names and handling procedures only; never commit secret values.
