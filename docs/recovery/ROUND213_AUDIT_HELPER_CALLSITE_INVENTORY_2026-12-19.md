# Round213 — recovered audit-helper call-site inventory (19 Dec 2026)

## Scope and provenance

This report inventories the shared `audit(...)` helper call sites in the preserved Round23 candidate. It does not modify or promote candidate application source.

- Candidate: `/mnt/data/ammb-recovery/r23/ammb-round21-next/server/index.ts`
- SHA-256: `0e00d003725faf2ef461b97b289eb599cade47aba7988dfc9dd16d2eb32eeda0`
- Size: 160,340 bytes
- Inventory method: exact text scan for `await audit(` and route registration patterns `app.get/post/put/patch/delete`.
- Result: **63 helper invocations on 60 physical lines**; 51 route declarations contain at least one call; 9 call-site lines are in internal functions/workers or other non-route code.
- Three direct `AuditLog.create(` occurrences were also observed in the file; these are not counted as shared-helper invocations.

## Exact call-site inventory

| Source line | Method | Route / context | Calls |
|---:|---|---|---:|
| 135 | PUT | `/api/tenant/settings` | 1 |
| 136 | PATCH | `/api/platform/tenants/:id/plan` | 1 |
| 187 | INTERNAL | demo-data seed flow | 1 |
| 201 | INTERNAL | demo-data cleanup flow | 1 |
| 205 | PATCH | `/api/platform/tenants/:id/status` | 1 |
| 221 | INTERNAL | tenant provisioning flow | 1 |
| 228 | POST | `/api/auth/register` | 1 |
| 229 | POST | `/api/auth/login` | 1 |
| 231 | POST | `/api/auth/mfa/confirm` | 1 |
| 232 | POST | `/api/auth/mfa/disable` | 1 |
| 233 | POST | `/api/auth/mfa/step-up` | 1 |
| 234 | POST | `/api/auth/verify-email` | 1 |
| 237 | POST | `/api/auth/reset-password` | 1 |
| 238 | POST | `/api/auth/change-password` | 1 |
| 244 | PATCH | `/api/notifications/inbox/:id/read` | 1 |
| 245 | PATCH | `/api/notifications/inbox/me/read-all` | 1 |
| 248 | PUT | `/api/notifications/preferences/me` | 1 |
| 250 | POST | `/api/privacy/consents/me` | 1 |
| 252 | POST | `/api/privacy/deletion-request` | 1 |
| 253 | POST | `/api/privacy/deletion-request/:id/cancel` | 1 |
| 255 | PATCH | `/api/admin/privacy/deletion-requests/:id` | 1 |
| 259 | POST | `/api/admin/privacy/legal-holds` | 1 |
| 261 | POST | `/api/admin/privacy/legal-holds/:id/release` | 1 |
| 262 | POST | `/api/admin/privacy/deletion-requests/:id/preview-erasure` | 1 |
| 283 | INTERNAL | privacy export flow | 1 |
| 286 | PATCH | `/api/members/me` | 2 |
| 290 | POST | `/api/members/saved-searches` | 2 |
| 291 | DELETE | `/api/members/saved-searches/:id` | 1 |
| 293 | POST | `/api/members/block` | 1 |
| 294 | DELETE | `/api/members/block/:accountId` | 1 |
| 295 | POST | `/api/introductions` | 1 |
| 304 | INTERNAL | notification dispatch / lifecycle flow | 1 |
| 314 | INTERNAL | introduction / matching workflow | 1 |
| 317 | POST | `/api/wali/accept/:id` | 1 |
| 318 | POST | `/api/wali/:id/revoke` | 1 |
| 319 | POST | `/api/introductions/:id/wali-review` | 1 |
| 327 | POST | `/api/services/appointments` | 1 |
| 329 | PATCH | `/api/services/appointments/:id` | 1 |
| 331 | POST | `/api/services/mahr/me` | 1 |
| 332 | PATCH | `/api/services/mahr/:id` | 1 |
| 337 | INTERNAL | event registration flow | 1 |
| 339 | POST | `/api/verification` | 1 |
| 341 | POST | `/api/reports` | 1 |
| 343 | PATCH | `/api/admin/verification/:id` | 1 |
| 345 | PATCH | `/api/admin/reports/:id` | 1 |
| 349 | PATCH | `/api/admin/moderation/cases/:id/assign` | 1 |
| 350 | PATCH | `/api/admin/moderation/cases/:id/priority` | 1 |
| 351 | PATCH | `/api/admin/moderation/cases/:id/status` | 1 |
| 352 | POST | `/api/admin/moderation/cases/:id/escalate` | 1 |
| 353 | POST | `/api/admin/moderation/cases/:id/enforcement` | 2 |
| 354 | POST | `/api/admin/moderation/cases/:id/evidence/upload` | 1 |
| 355 | POST | `/api/admin/moderation/evidence/:id/scan` | 1 |
| 358 | POST | `/api/moderation/appeals` | 1 |
| 359 | POST | `/api/moderation/cases/:id/appeals` | 1 |
| 361 | PATCH | `/api/admin/moderation/appeals/:id/claim` | 1 |
| 362 | PATCH | `/api/admin/moderation/appeals/:id` | 1 |
| 364 | POST | `/api/admin/chapters` | 1 |
| 365 | POST | `/api/admin/events` | 1 |
| 396 | INTERNAL | moderation SLA worker | 1 |
| 397 | INTERNAL | temporary suspension expiry worker | 1 |

## Risk classification and what this scan does not prove

The helper definition is:

```ts
const audit = async (...) => {
  try {
    await AuditLog.create(...);
  } catch (e) {
    console.warn('Audit logging failed', e);
  }
};
```

This catch converts durable audit-write failure into apparent success. The inventory includes identity/security, tenant/platform administration, privacy/data rights, moderation/enforcement, member safety, introductions, Wali, appointments, Mahr, verification, reports, events, notifications and background workers.

The scan intentionally does **not** infer transaction safety from call order on compressed one-line handlers. Each call site still requires statement-level review to determine whether the mutation preceded the audit, whether a session is available, whether external side effects occur, and whether compensating rollback exists. The existence of direct `AuditLog.create` calls elsewhere does not make the shared helper safe.

## Required remediation design

1. **Do not change the helper to throw globally.** Many call sites may mutate first; throwing after the mutation would return an error while leaving the mutation committed.
2. **Classify events** into security-critical state transitions, user-visible lifecycle events, and explicitly best-effort telemetry. Authentication events that can affect access, privileged administration, privacy/legal holds, moderation/enforcement and safety reports must not be silently lost.
3. **Use transactionally coupled persistence** for supported MongoDB replica-set deployments: state mutation plus audit row in the same session/transaction. Return success only after commit.
4. **For non-transactional/external effects**, use a durable outbox/intent record committed before dispatch, with idempotency key, retry state, lease/claim protocol, dead-letter/reconciliation visibility and redacted payloads. Do not claim exactly-once delivery; provide idempotent at-least-once processing.
5. **Failure behavior:** if neither atomic audit nor durable intent can be persisted, do not report the security-sensitive action as successful. Where an external irreversible effect already occurred, record a compensating/reconciliation obligation and surface an operator alert rather than pretending rollback.
6. **Test with failure injection** at each persistence boundary, concurrent requests, process interruption, duplicate retries and transaction abort. Assert that no critical action reports success without a durable audit event or durable pending intent.
7. **Protect audit data:** tenant scope, actor/target references, action, outcome, correlation ID and safe metadata only. Exclude passwords, OTPs, MFA secrets, session/refresh tokens, appeal tokens, raw credentials and sensitive report content.

## Next implementation gate

The source baseline must first be selected and reconciled across Round20/Round23/Iteration16. The exact candidate file hash above is a provenance pin, not a canonical-main source file. Implement the transaction/outbox changes on the reconciled candidate, then run unit failure-injection tests and disposable MongoDB replica-set integration tests before promotion.

## Verification boundary

- Verified: exact source file hash/size; 63 textual helper invocations on 60 lines; 51 route declarations and 9 internal call-site lines; 3 direct `AuditLog.create(` occurrences.
- Not verified: transaction behavior, runtime request outcomes, MongoDB replica-set behavior, failure injection, worker retries, or canonical-main integration.
- Related issue: [#32](https://github.com/AMMBureau/ammbureau/issues/32).

**Release decision: Production NO-GO.**
