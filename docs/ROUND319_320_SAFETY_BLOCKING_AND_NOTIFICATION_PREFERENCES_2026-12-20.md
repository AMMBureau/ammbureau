# Round319–320 — safety blocking and notification preference delivery

**Date:** 20 December 2026  
**Canonical baseline:** `main` after PR #272, merge commit `103e0c12879d3444039ff4cc61ddb2241cb5f995`  
**Release posture:** **NO-GO** — pure policy helpers do not establish complete safety or notification services.

## 1. PR #271 — member blocking lifecycle

Merge commit: `315244a02222d2373773424b61ede7ef155b887a`

Files:
- `frontend/src/memberBlockingLifecycle.mjs`
- `frontend/src/memberBlockingLifecycle.test.mjs`

Delivered contract:
- Member-controlled block creation and revocation.
- Tenant and target-tenant checks.
- Self-block and duplicate active-block rejection.
- Only the original blocker may revoke the block.
- Audit references and reason codes.
- Bilateral block lookup so either direction is treated as blocked.

Remaining runtime work: enforce blocks consistently in database discovery, introductions, messaging, media access, search and notification fanout. The helper is not an authenticated service or a database query interceptor.

## 2. PR #272 — notification preference lifecycle

Merge commit: `103e0c12879d3444039ff4cc61ddb2241cb5f995`

Files:
- `frontend/src/notificationPreferenceLifecycle.mjs`
- `frontend/src/notificationPreferenceLifecycle.test.mjs`

Delivered contract:
- Per-category and per-channel preferences for email, push, SMS and in-app.
- Member/tenant ownership checks.
- Opt-out support for marketing and product updates.
- At least one enabled channel retained for essential billing, security, safety and legal notices.
- Channel-specific preferences remain authoritative: a disabled channel is never treated as enabled merely because another essential channel is configured.
- Audit references and invalid category/channel rejection.

Remaining runtime work: provider delivery, lawful-notice policy, quiet hours, suppression, outbox persistence, delivery receipts, bounce/complaint handling and notification preference enforcement across all producers.

## 3. Verification

Both PR heads passed:
- Frontend build and Node test suite.
- Frontend navigation unit tests.
- Tenant isolation/privacy contract tests.
- Recovery documentation invariants.
- Round118/Round123 recovery artifact integrity.

Post-merge frontend build/test and recovery-governance checks passed for both merge commits. PR #271: frontend build/test run #50679742724 and recovery-governance run #50679742747. PR #272: frontend build/test run #50679777186 and recovery-governance run #50679777107. These verify the isolated workspace and pure helper contracts only; they do not establish live service operation.

## 4. Integration checklist

1. Derive block and preference writes from authenticated sessions and tenant context.
2. Persist block and preference state with transactional audit references.
3. Enforce bilateral blocks before discovery results, introduction creation, message send/delivery, media access and notification fanout.
4. Apply notification preferences in every notification producer and worker; preserve mandatory legal/security delivery through an enabled channel.
5. Implement provider adapters, quiet-hour/time-zone policy, retries, delivery receipts, unsubscribe and bounce/complaint handling.
6. Add adversarial race tests for block/unblock versus message send, discovery and notification dispatch.
7. Add authenticated browser journeys, accessibility checks and live tenant-isolation acceptance.

**Production remains NO-GO.**
