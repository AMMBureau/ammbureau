# Round89 — Audit invocation transaction inventory

**Candidate-only static inventory.** Source: `server/index.ts` from the recovered Round23 candidate after Round87/Round88 replay. This report does not modify application code or claim live database behaviour.

## Snapshot facts

- Shared helper at line 93 wraps `AuditLog.create(...)` in `try/catch`, logs a warning, and returns normally on persistence failure.
- The source contains **60 physical lines** with audit calls and **63 individual `await audit(...)` invocations**. Invocation-level count is authoritative.
- Two action labels are dynamic expressions (consent decision and photo-consent state); both are explicitly represented below.
- The same-line DB-write indicator detects only selected direct Mongoose write method names before each invocation on that physical line. It is not transaction proof or complete control-flow analysis.

## Call-site inventory

| # | Line | Action | Initial review | Direct DB write marker earlier on line? |
|---:|---:|---|---|---|
| 1 | 135 | `tenant.settings_update` | High-priority review | Yes |
| 2 | 136 | `tenant.plan_change` | High-priority review | Yes |
| 3 | 187 | `demo_data.seed` | High-priority review | Not detected |
| 4 | 201 | `demo_data.cleanup` | High-priority review | Not detected |
| 5 | 205 | `tenant.status_change` | High-priority review | Yes |
| 6 | 221 | `tenant.provision` | High-priority review | Not detected |
| 7 | 228 | `account.register` | High-priority review | Yes |
| 8 | 229 | `account.login` | High-priority review | Yes |
| 9 | 231 | `account.mfa_enabled` | High-priority review | Yes |
| 10 | 232 | `account.mfa_disabled` | High-priority review | Yes |
| 11 | 233 | `account.step_up_verified` | High-priority review | Not detected |
| 12 | 234 | `account.email_verified` | High-priority review | Yes |
| 13 | 237 | `account.password_reset` | High-priority review | Yes |
| 14 | 238 | `account.password_change` | High-priority review | Yes |
| 15 | 244 | `notification.read` | Review | Yes |
| 16 | 245 | `notification.read_all` | Review | Yes |
| 17 | 248 | `notification.preference_update` | Review | Yes |
| 18 | 250 | `ConsentRecord` | Review | Yes |
| 19 | 252 | `privacy.deletion_request` | High-priority review | Yes |
| 20 | 253 | `privacy.deletion_request_cancel` | High-priority review | Yes |
| 21 | 255 | `privacy.deletion_request_review` | High-priority review | Yes |
| 22 | 259 | `privacy.legal_hold.created` | High-priority review | Yes |
| 23 | 261 | `privacy.legal_hold.released` | High-priority review | Yes |
| 24 | 262 | `privacy.erasure.preview` | High-priority review | Yes |
| 25 | 283 | `privacy.data_export` | High-priority review | Not detected |
| 26 | 286 | `member.profile_update` | Review | Yes |
| 27 | 286 | `Member` | Review | Yes |
| 28 | 290 | `discovery.saved_search_update` | Review | Yes |
| 29 | 290 | `discovery.saved_search_create` | Review | Yes |
| 30 | 291 | `discovery.saved_search_delete` | Review | Yes |
| 31 | 293 | `safety.block` | Review | Yes |
| 32 | 294 | `safety.unblock` | Review | Yes |
| 33 | 295 | `introduction.request` | Review | Yes |
| 34 | 304 | `introduction.status_change` | Review | Yes |
| 35 | 314 | `wali.invitation_created` | Review | Not detected |
| 36 | 317 | `wali.invitation_accept` | Review | Yes |
| 37 | 318 | `wali.relationship_revoked` | Review | Yes |
| 38 | 319 | `introduction.wali_review` | Review | Yes |
| 39 | 327 | `appointment.request` | Review | Yes |
| 40 | 329 | `appointment.status_change` | Review | Yes |
| 41 | 331 | `mahr.draft_create` | Review | Yes |
| 42 | 332 | `mahr.draft_update` | Review | Yes |
| 43 | 337 | `event.registration` | High-priority review | Not detected |
| 44 | 339 | `verification.request` | Review | Yes |
| 45 | 341 | `moderation.case_created` | High-priority review | Not detected |
| 46 | 343 | `verification.review` | Review | Yes |
| 47 | 345 | `report.review` | Review | Yes |
| 48 | 349 | `moderation.case_assign` | High-priority review | Yes |
| 49 | 350 | `moderation.case_priority` | High-priority review | Yes |
| 50 | 351 | `moderation.case_status` | High-priority review | Yes |
| 51 | 352 | `moderation.case_escalate` | High-priority review | Yes |
| 52 | 353 | `moderation.enforcement` | High-priority review | Yes |
| 53 | 353 | `moderation.appeal_token_delivery_failed` | High-priority review | Yes |
| 54 | 354 | `moderation.evidence_upload` | High-priority review | Yes |
| 55 | 355 | `moderation.evidence_scan` | High-priority review | Yes |
| 56 | 358 | `moderation.appeal_submit_token` | High-priority review | Not detected |
| 57 | 359 | `moderation.appeal_submit` | High-priority review | Not detected |
| 58 | 361 | `moderation.appeal_claim` | High-priority review | Not detected |
| 59 | 362 | `moderation.appeal_decision` | High-priority review | Yes |
| 60 | 364 | `chapter.create` | High-priority review | Yes |
| 61 | 365 | `event.create` | High-priority review | Yes |
| 62 | 396 | `moderation.sla_breach` | High-priority review | Yes |
| 63 | 397 | `moderation.temporary_suspension_expired` | High-priority review | Not detected |

## Required remediation sequence

1. Expand each route/helper into a multi-line control-flow record; identify every persisted mutation, external side effect, and response boundary.
2. Classify each event as mandatory security evidence, operational evidence, or non-critical telemetry. Do not infer final criticality from the action name alone.
3. For mandatory events, use MongoDB transactions only when all participating writes share the same session and the deployment topology supports transactions.
4. For external effects or unsupported transaction boundaries, persist a durable outbox intent atomically with the domain mutation; dispatch idempotently and expose backlog/reconciliation.
5. Inject audit/outbox persistence failures for every critical action family. Assert rollback/no mutation or durable retry intent before any success response.
6. Test crash-after-commit/before-dispatch, duplicate retry, tenant boundaries, metadata redaction, and outbox backlog.
7. Keep best-effort logging only for explicitly classified telemetry. Never silently downgrade mandatory security audit events.

## Explicit non-claims

- This inventory does not prove every audit invocation is security-critical.
- The same-line lexical scan does not prove whether helper calls or prior lines mutate the database.
- A global throw is not a safe standalone patch: an error after a prior committed mutation can leave state changed despite an error response.
- No Mongoose integration, MongoDB transaction, API, or browser test was run.
- No application code was changed; nothing here is integrated into GitHub `main`.

## Release decision

**Production NO-GO.** The swallowed audit-write failure remains unresolved pending route-level atomicity design and runtime failure-injection verification.
