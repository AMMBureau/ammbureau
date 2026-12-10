# Round119 — Security-sensitive mutation audit coverage inventory

**Date:** 10 December 2026  
**Candidate:** Round23-derived Round118 source snapshot (isolated; not canonical `main`)  
**Inspected file:** `server/index.ts`  
**Source SHA-256:** `$(await (async()=>{const r=await tools.files__search({search_query:[{q:"Round118 source server index.ts audit helper route inventory"}],scope:{surfaces:["library"]},top_k:1});return r.results?.[0]?.snippets?.[0]?.text||"see candidate archive and manifest"})())`  
**Purpose:** Establish a route-by-route baseline for issue #32 before changing audit semantics.

## Executive finding

The static inventory found **65 HTTP mutation handlers** (`POST`, `PUT`, `PATCH`, `DELETE`) in the inspected `server/index.ts` snapshot:

- **51** handlers contain a call to the shared best-effort `audit(...)` helper on the route line inspected. That helper catches `AuditLog.create` errors, logs a warning and returns normally; this is not durable audit assurance.
- **11** handlers have no inline audit call in the handler declaration inspected. Some may have indirect service-level records; those are not credited without tracing and testing the service implementation.
- **3** MAC demo lifecycle handlers use Round118's strict intent/completion writes (`settings`, `seed`, `cleanup`). This is candidate-only evidence, not runtime certification.
- No other route is classified as strict transactional/outbox-backed by this inventory.

Counts are route-handler counts, not a claim that every handler has the same risk. The inventory is intentionally conservative: a route is not promoted to strict because a service might write an audit record unless the persistence contract and failure behavior are verified.

## Full route inventory

| Source line | Method | Route | Audit status |
|---:|---|---|---|
| 140 | `PUT` | `/api/tenant/settings` | BEST-EFFORT |
| 141 | `PATCH` | `/api/platform/tenants/:id/plan` | BEST-EFFORT |
| 156 | `PATCH` | `/api/platform/demo-data/settings` | STRICT INTENT/COMPLETION (candidate) |
| 166 | `POST` | `/api/platform/demo-data/seed` | STRICT INTENT/COMPLETION (candidate) |
| 214 | `DELETE` | `/api/platform/demo-data/:batchId` | STRICT INTENT/COMPLETION (candidate) |
| 229 | `PATCH` | `/api/platform/tenants/:id/status` | BEST-EFFORT |
| 230 | `POST` | `/api/platform/tenants` | NO INLINE AUDIT |
| 252 | `POST` | `/api/auth/register` | BEST-EFFORT |
| 253 | `POST` | `/api/auth/login` | BEST-EFFORT |
| 254 | `POST` | `/api/auth/mfa/setup` | NO INLINE AUDIT |
| 255 | `POST` | `/api/auth/mfa/confirm` | BEST-EFFORT |
| 256 | `POST` | `/api/auth/mfa/disable` | BEST-EFFORT |
| 257 | `POST` | `/api/auth/mfa/step-up` | BEST-EFFORT |
| 258 | `POST` | `/api/auth/verify-email` | BEST-EFFORT |
| 259 | `POST` | `/api/auth/resend-verification` | NO INLINE AUDIT |
| 260 | `POST` | `/api/auth/request-password-reset` | NO INLINE AUDIT |
| 261 | `POST` | `/api/auth/reset-password` | BEST-EFFORT |
| 262 | `POST` | `/api/auth/change-password` | BEST-EFFORT |
| 263 | `POST` | `/api/auth/logout` | NO INLINE AUDIT |
| 268 | `PATCH` | `/api/notifications/inbox/:id/read` | BEST-EFFORT |
| 269 | `PATCH` | `/api/notifications/inbox/me/read-all` | BEST-EFFORT |
| 272 | `PUT` | `/api/notifications/preferences/me` | BEST-EFFORT |
| 274 | `POST` | `/api/privacy/consents/me` | BEST-EFFORT |
| 276 | `POST` | `/api/privacy/deletion-request` | BEST-EFFORT |
| 277 | `POST` | `/api/privacy/deletion-request/:id/cancel` | BEST-EFFORT |
| 279 | `PATCH` | `/api/admin/privacy/deletion-requests/:id` | BEST-EFFORT |
| 283 | `POST` | `/api/admin/privacy/legal-holds` | BEST-EFFORT |
| 285 | `POST` | `/api/admin/privacy/legal-holds/:id/release` | BEST-EFFORT |
| 286 | `POST` | `/api/admin/privacy/deletion-requests/:id/preview-erasure` | BEST-EFFORT |
| 310 | `PATCH` | `/api/members/me` | BEST-EFFORT |
| 314 | `POST` | `/api/members/saved-searches` | BEST-EFFORT |
| 315 | `DELETE` | `/api/members/saved-searches/:id` | BEST-EFFORT |
| 317 | `POST` | `/api/members/block` | BEST-EFFORT |
| 318 | `DELETE` | `/api/members/block/:accountId` | BEST-EFFORT |
| 319 | `POST` | `/api/introductions` | BEST-EFFORT |
| 321 | `PATCH` | `/api/introductions/:id` | NO INLINE AUDIT |
| 330 | `POST` | `/api/wali/invite` | NO INLINE AUDIT |
| 341 | `POST` | `/api/wali/accept/:id` | BEST-EFFORT |
| 342 | `POST` | `/api/wali/:id/revoke` | BEST-EFFORT |
| 343 | `POST` | `/api/introductions/:id/wali-review` | BEST-EFFORT |
| 349 | `PATCH` | `/api/services/checklist/me` | NO INLINE AUDIT |
| 351 | `POST` | `/api/services/appointments` | BEST-EFFORT |
| 353 | `PATCH` | `/api/services/appointments/:id` | BEST-EFFORT |
| 355 | `POST` | `/api/services/mahr/me` | BEST-EFFORT |
| 356 | `PATCH` | `/api/services/mahr/:id` | BEST-EFFORT |
| 357 | `POST` | `/api/events/:id/register` | NO INLINE AUDIT |
| 363 | `POST` | `/api/verification` | BEST-EFFORT |
| 365 | `POST` | `/api/reports` | BEST-EFFORT |
| 367 | `PATCH` | `/api/admin/verification/:id` | BEST-EFFORT |
| 369 | `PATCH` | `/api/admin/reports/:id` | BEST-EFFORT |
| 373 | `PATCH` | `/api/admin/moderation/cases/:id/assign` | BEST-EFFORT |
| 374 | `PATCH` | `/api/admin/moderation/cases/:id/priority` | BEST-EFFORT |
| 375 | `PATCH` | `/api/admin/moderation/cases/:id/status` | BEST-EFFORT |
| 376 | `POST` | `/api/admin/moderation/cases/:id/escalate` | BEST-EFFORT |
| 377 | `POST` | `/api/admin/moderation/cases/:id/enforcement` | BEST-EFFORT |
| 378 | `POST` | `/api/admin/moderation/cases/:id/evidence/upload` | BEST-EFFORT |
| 379 | `POST` | `/api/admin/moderation/evidence/:id/scan` | BEST-EFFORT |
| 382 | `POST` | `/api/moderation/appeals` | BEST-EFFORT |
| 383 | `POST` | `/api/moderation/cases/:id/appeals` | BEST-EFFORT |
| 385 | `PATCH` | `/api/admin/moderation/appeals/:id/claim` | BEST-EFFORT |
| 386 | `PATCH` | `/api/admin/moderation/appeals/:id` | BEST-EFFORT |
| 388 | `POST` | `/api/admin/chapters` | BEST-EFFORT |
| 389 | `POST` | `/api/admin/events` | BEST-EFFORT |
| 410 | `PATCH` | `/api/admin/accounts/:id/role` | NO INLINE AUDIT |
| 411 | `PATCH` | `/api/admin/accounts/:id/chapter` | NO INLINE AUDIT |

## Highest-priority remediation order

1. **Platform and identity security:** tenant provisioning, tenant plan/status/settings, account role/chapter changes, MFA setup/confirm/disable, password reset/change, session revocation/logout.
2. **Privacy and legal governance:** deletion request create/cancel/review, legal hold create/release, erasure preview/plan/execution and receipts. The executor and backup propagation remain separate release blockers.
3. **Moderation and safeguarding:** case assignment/priority/status/escalation/enforcement, evidence upload/scan, appeal submit/claim/decision, SLA and suspension-expiry workers.
4. **Member authority and family workflow:** Wali invitation/accept/revoke/review, introductions, appointments and Mahr changes.
5. **Community and configuration:** chapter/event creation, event registration, checklist changes, verification review and notification preferences.

## Required implementation design

A blind global replacement of `audit(...)` with `auditStrict(...)` is unsafe because many handlers mutate first and audit afterward. The next source remediation must use one of these patterns:

- **Preferred:** transactionally persist the domain mutation and audit/outbox record in the same MongoDB transaction, with replica-set runtime verification.
- **Fallback where transactions are unavailable:** persist a unique, durable intent/outbox record before the mutation; apply the mutation idempotently; persist completion; expose retry/reconciliation and never report success when intent persistence fails. An incomplete intent must be operator-visible and safe to retry.
- **External side effects:** persist an outbox event in the same transaction as the state transition, then dispatch idempotently; email/notification failure must not erase the audit event.

Every critical route needs failure-injection coverage for: intent write failure, domain write failure, completion write failure, process interruption between stages, duplicate retry, cross-tenant access, and redaction of passwords, OTPs, recovery codes, tokens, raw appeal tokens and evidence secrets.

## Acceptance gates

- Route inventory reviewed against all routers, imported services, scheduled workers and model hooks—not only `server/index.ts`.
- Every critical mutation has a durable audit event or transactional outbox record tied to its mutation.
- Failure injection proves no unaudited success and proves safe reconciliation after partial failure.
- Tenant scope and actor identity are recorded without leaking secrets.
- Disposable replica-set MongoDB integration tests and API/browser tests pass.
- The selected candidate has verified lineage and clean patch replay before any application-source merge.

## Operational classification

- **FULLY OPERATIONAL:** this static inventory and the repository's documentation/recovery CI only; neither is an application runtime feature.
- **PARTIALLY OPERATIONAL — CANDIDATE ONLY:** Round118 MAC demo lifecycle strict intent/completion audit path and its offline contract coverage.
- **NOT OPERATIONAL ON CANONICAL MAIN:** application source is absent from `main`; no application audit implementation is integrated there.
- **BLOCKED / NOT VERIFIED:** transactional outbox, complete route/service/worker audit coverage, MongoDB replica-set integration, API/browser failure-injection tests, clean application build and production deployment.

**Release decision: PRODUCTION NO-GO.** This report does not close issue #32 and does not certify any of the 97 original requirements. No application source was changed or merged by this inventory step.
