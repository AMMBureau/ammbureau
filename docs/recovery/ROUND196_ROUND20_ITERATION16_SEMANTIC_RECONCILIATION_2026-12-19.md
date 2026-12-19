# Round196 — Round20/Iteration16 semantic reconciliation and tenant query hardening

## Scope and evidence boundary

This report records a fresh local byte-level comparison of the preserved Round20, Round23 and Iteration16 workspaces, the security-reconciliation decision, and the focused tenant-query source change merged by PR #133. It does not claim that the full recovered application has been integrated into canonical `main`.

## Source inventory comparison

| Comparison | Result |
|---|---:|
| Round20 normalized files | 233 |
| Round23 normalized files | 239 |
| Iteration16 normalized files | 163 |
| Round20 / Round23 shared paths | 233 |
| Round20 / Round23 identical shared files | 231 |
| Round20 / Round23 differing shared files | 2 |
| Round20 / Iteration16 shared paths | 114 |
| Round20 / Iteration16 differing shared files | 66 |
| Round20-only paths vs Iteration16 | 119 |
| Iteration16-only paths vs Round20 | 49 |

Round20 and Round23 are closely aligned in the inspected application core; their only two differing shared paths are `.env.example` and `package.json`. Iteration16 is a materially different, smaller application snapshot, not a drop-in replacement.

## Material capability and security differences

The following source files were specifically inspected:

- `src/App.tsx`: Round20 is approximately 102 KB; Iteration16 approximately 81 KB. Iteration16's frontend is materially smaller and omits/reduces product areas and views present in Round20.
- `server/index.ts`: Round20 is approximately 160 KB; Iteration16 approximately 109 KB. Iteration16 removes or lacks multiple moderation, evidence, appeal, erasure and workflow routes/helpers present in Round20.
- `server/authorization.ts`: Iteration16 removes explicit permission keys including `moderation.case.manage`, `moderation.evidence.read`, `moderation.appeal.review`, `moderation.enforcement.manage`, `notifications.delivery.read`, and `privacy.deletion.review`. Do not replace the richer permission catalogue with Iteration16's reduced catalogue.
- `server/security.mjs`: Round20 retains TOTP generation/verification and encrypted MFA-secret helpers. Iteration16's version removes these functions. Preserve the MFA implementation.
- `server/notificationService.ts`: Round20 uses notification lease tokens, conditional claims/finalization and bounded retry behavior. Iteration16 removes lease-token fencing and sends without the same idempotency key. Retain Round20's stronger worker concurrency/idempotency behavior.
- `package.json`: Iteration16 removes a number of operational scripts and tests, including production configuration, tenant boundaries, MFA, route audit, moderation contracts, evidence storage, live HTTP security, runtime preflight and erasure-governance checks.
- `server/tenantContext.ts`: Iteration16 contributes useful additional fail-closed handling for replacement updates and legacy query operations. Canonical `main` already contains later Round184/Round186 demo-provenance hardening and a stronger nested protected-path scanner in `tenantQuerySafety.mjs`; retain those later controls.

Iteration16 also contains useful server-bootstrap hardening candidates that require a separate integration review: cookie-session CSRF Origin/Referer validation, conditional trust-proxy configuration, and a restrictive Content-Security-Policy. These should be ported selectively into the full recovered bootstrap only after checking required API/evidence upload behavior, reverse-proxy topology, CORS and deployment configuration. Do not copy the Iteration16 bootstrap wholesale.

## Round196 source change merged

PR [#133](https://github.com/AMMBureau/ammbureau/pull/133) merged to `main` at `72dd69a4b91fe5c2f2f4a3ad2b33704a7cccb825`.

Changes:
1. Reject replacement-style updates on tenant-owned query middleware instead of trying to sanitize arbitrary replacement documents.
2. Disable `replaceOne` and `findOneAndReplace` on tenant-owned schemas so replacement operations cannot erase or rewrite tenant/demo ownership metadata.
3. Add tenant scoping to legacy `count` and `findOneAndRemove` query operations.
4. Add regression contract assertions.
5. Update a stale source-contract test to match the canonical `$setOnInsert` server-side demo-provenance stamping behavior.

Verification on the exact PR head `a60e48c393b9e72ea73d761d0a98b00dec2eabc5`:
- Tenant query safety workflow run #60: **success**.
- Recovery governance workflow run #648: **success**.
- The initial run #59 exposed one stale test assertion that expected older direct update stamping; the test was corrected to assert the current `$setOnInsert` behavior and the rerun passed.
- These are dependency-free source/model-registration contract checks, not live MongoDB integration or production acceptance.

## Remaining reconciliation actions

1. Review the remaining divergent shared paths one by one, preserving the Round20/Round23 feature baseline and retaining stronger Iteration16 controls only where compatible and demonstrably safer.
2. Port CSRF Origin/Referer validation into the complete application bootstrap with tests for cookie-authenticated mutations, Referer fallback, malformed/missing origin and bearer-only clients.
3. Review proxy trust and CSP against the actual deployment topology, Vite/static asset policy, API endpoints, evidence upload and external integrations before changing headers or trust settings.
4. Preserve Round20's MFA, moderation/evidence/appeal, erasure, route authorization, rate-limit and notification lease/idempotency behavior.
5. Import the reconciled full frontend/backend source into a dedicated branch with a complete path/hash manifest; fetch the branch back and verify every file byte-for-byte.
6. Restore authentic dependency installation, client/server builds, disposable MongoDB/API integration, browser E2E and staging acceptance.
7. Continue MAC deployment control plane and autonomous-agent lifecycle as separate P0/P1 workstreams after their exact source lineage is recovered.

## Release status

Canonical `main` still does not contain the full product root `package.json`, complete product `src/App.tsx`, or complete backend `server/index.ts`. The Round20/Round23/Iteration16 full-source reconciliation and authenticated runtime acceptance remain open. No live MAC vault, Telegram webhook, autonomous-agent deployment, or production deployment is certified. Production remains **NO-GO**.
