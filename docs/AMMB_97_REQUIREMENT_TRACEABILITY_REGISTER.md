# AMMB 97-Requirement Implementation Traceability Register

**Version:** 1.1 — corrected against the original implementation backlog and Round22 workstream inventory.  
**Repository:** [AMMBureau/ammbureau](https://github.com/AMMBureau/ammbureau)  
**Current release decision:** **NO-GO**. This register is evidence governance, not application completion.

## Source of truth and counting rules

This register now uses the **97 individually named requirements from the original `docs/IMPLEMENTATION_BACKLOG.md`** (26 November 2026), in their original order and with their original status labels and acceptance criteria preserved. It does not substitute a newly invented 97-item feature list.

The 26 workstreams are the exact tracked modules from the Round22 reconciliation: 8 P0, 11 P1 and 7 P2. The seven roadmap phases are a separate planning dimension. Do not conflate requirement count, workstream count, roadmap phases, routes, models, screens or files.

**Canonical acceptance status for all rows:** UNVERIFIED — NOT ACCEPTED. The original backlog status is reproduced as historical source classification only. Candidate code/test evidence has not yet been attached to every individual requirement and no candidate has been integrated into canonical `main`.

## Status vocabulary

- **UNVERIFIED — NOT ACCEPTED:** no complete row-level source + acceptance evidence bundle.
- **CANDIDATE SOURCE — UNVERIFIED:** exact candidate source path/hash exists, but canonical integration or runtime acceptance is outstanding.
- **INTEGRATED — NOT RUNTIME VERIFIED:** on canonical branch, live acceptance outstanding.
- **RUNTIME VERIFIED — NOT RELEASED:** controlled acceptance passed; production gates remain.
- **ACCEPTED:** all row-specific criteria and release controls passed.
- **BLOCKED:** a named dependency prevents safe implementation or verification.

## Individually numbered 97 requirements

| ID | Original requirement (verbatim) | Primary workstream | Historical backlog status | Acceptance criteria (verbatim) | Current evidence state |
|---|---|---|---|---|---|
| AMMB-001 | Tenant registry and slug | WS01 Tenant registry/context | Foundation | Registry CRUD, canonical slug, uniqueness, lifecycle, tenant metadata | UNVERIFIED — NOT ACCEPTED |
| AMMB-002 | Tenant selection/context | WS01 Tenant registry/context | Foundation | Resolve selector; server context; mismatch session rejection; invalid tenant fails closed | UNVERIFIED — NOT ACCEPTED |
| AMMB-003 | Tenant query/write isolation | WS01 Tenant registry/context | Foundation, unverified | TenantId required; query/write/aggregate guards; aggregation cross-collection stages and bulkWrite denied; missing context fails; negative tests for every route | UNVERIFIED — NOT ACCEPTED |
| AMMB-004 | Tenant provisioning | WS01 Tenant registry/context | Foundation | Registry + admin creation, compensating rollback and audit; transaction support, config/entitlements and failure integration tests | UNVERIFIED — NOT ACCEPTED |
| AMMB-005 | Tenant lifecycle | WS01 Tenant registry/context | Partial | Activate/suspend/archive exists; pending, deletion request, export, retention, deletion and restore remain | UNVERIFIED — NOT ACCEPTED |
| AMMB-006 | Tenant administrator | WS24 Tenant operations | Foundation | Initial admin creation exists; invite, verification, MFA, onboarding and role grants remain | UNVERIFIED — NOT ACCEPTED |
| AMMB-007 | Tenant settings/branding | WS24 Tenant operations | Foundation metadata | UI CRUD, theme, logo, domains, privacy policy, locale, region, currency, time zone | UNVERIFIED — NOT ACCEPTED |
| AMMB-008 | Tenant plan/entitlements | WS24 Tenant operations | Metadata only | Feature enforcement, quota, usage metering, plan upgrade/downgrade, billing | UNVERIFIED — NOT ACCEPTED |
| AMMB-009 | Dedicated tenant data tier | WS24 Tenant operations | Planned | DB/cluster/region routing, migration, backup/restore and isolation options | UNVERIFIED — NOT ACCEPTED |
| AMMB-010 | Tenant identity federation | WS24 Tenant operations | Planned | Secure account/membership linking across tenants without account data leakage | UNVERIFIED — NOT ACCEPTED |
| AMMB-011 | Tenant export/delete | WS24 Tenant operations | Planned | Full scoped export, deletion/retention, backups and storage, proof/receipt | UNVERIFIED — NOT ACCEPTED |
| AMMB-012 | Platform Admin Console | WS02 Platform Admin Console | Foundation UI | Provision/list/suspend/activate; MFA, permissions, audit and support operations remain | UNVERIFIED — NOT ACCEPTED |
| AMMB-013 | Platform Admin Dashboard | WS02 Platform Admin Console | Planned | Tenant analytics, cross-tenant aggregate thresholds, billing and system alerts | UNVERIFIED — NOT ACCEPTED |
| AMMB-014 | Registration/login/logout | WS03 Authentication | Implemented (unverified) | Validation, password hash, tenant binding, secure session | UNVERIFIED — NOT ACCEPTED |
| AMMB-015 | Email verification | WS03 Authentication | Implemented (unverified) | Hashed single-use 24-hour token, resend, auth rate limit, email adapter; provider delivery and runtime tests | UNVERIFIED — NOT ACCEPTED |
| AMMB-016 | Password reset/recovery | WS03 Authentication | Implemented (unverified) | Hashed single-use 60-minute token, generic response, invalidates sessions; delivery/runtime tests | UNVERIFIED — NOT ACCEPTED |
| AMMB-017 | Password change | WS03 Authentication | Implemented (unverified) | Current-password check, 12+ new password, session-version revocation; UI exists | UNVERIFIED — NOT ACCEPTED |
| AMMB-018 | MFA for platform/tenant admins | WS03 Authentication | Release gate | TOTP or passkey; recovery codes; enforced for privileged accounts | UNVERIFIED — NOT ACCEPTED |
| AMMB-019 | Session/device management | WS03 Authentication | Foundation | Session version, logout/password reset/change revocation; device list, targeted revoke and inactivity policy remain | UNVERIFIED — NOT ACCEPTED |
| AMMB-020 | RBAC/permission grants | WS05 RBAC/permissions | Foundation | Roles plus permission matrix, tenant scope, resource attributes, separation of duties | UNVERIFIED — NOT ACCEPTED |
| AMMB-021 | Chapter scope | WS05 RBAC/permissions | Partial | All routes restricted to assigned chapter and tenant; negative tests | UNVERIFIED — NOT ACCEPTED |
| AMMB-022 | CSRF/XSS/CSP | WS03 Authentication | Release gate | CSRF defense for cookie auth, CSP, sanitization, security headers, tests | UNVERIFIED — NOT ACCEPTED |
| AMMB-023 | Rate limits | WS03 Authentication | Partial | Auth-route in-memory limits with recovery/login throttles; shared store, tenant/user/global limits and alerting remain | UNVERIFIED — NOT ACCEPTED |
| AMMB-024 | Audit | WS26 Audit/observability | Partial | Verified tenant, actor, target, action, correlation, redaction, retention and tamper protection | UNVERIFIED — NOT ACCEPTED |
| AMMB-025 | Secret management | WS08 Deployment | Planned | Environment/secret manager; rotation; no secrets in source/logs | UNVERIFIED — NOT ACCEPTED |
| AMMB-026 | Secure migration | WS06 Tenant data migration | Release gate | Backup, dry-run, owner validation, duplicate/index review, rollback | UNVERIFIED — NOT ACCEPTED |
| AMMB-027 | Member onboarding | WS09 Member onboarding/profile | Partial | Steps, progress, consent, validation, accessibility, country-specific policy | UNVERIFIED — NOT ACCEPTED |
| AMMB-028 | Profile CRUD | WS09 Member onboarding/profile | Implemented (unverified) | Complete profile schema, field-level privacy, preview and edit history as needed | UNVERIFIED — NOT ACCEPTED |
| AMMB-029 | Profile visibility | WS09 Member onboarding/profile | Partial | Members/private discovery visibility; field-level visibility and policy authorization remain | UNVERIFIED — NOT ACCEPTED |
| AMMB-030 | Profile cards/tabs | WS09 Member onboarding/profile | Existing prototype | Bio/Deen, family, compatibility, media/privacy; data-backed and privacy-filtered | UNVERIFIED — NOT ACCEPTED |
| AMMB-031 | Preferences | WS09 Member onboarding/profile | Partial | Preference schema, validation, private preference access, purpose-limited filtering | UNVERIFIED — NOT ACCEPTED |
| AMMB-032 | Discovery filters | WS10 Match discovery | Partial | Age, country, region, gender exist; language, goals, education, values filters and pagination | UNVERIFIED — NOT ACCEPTED |
| AMMB-033 | Compatibility | WS10 Match discovery | Planned | Explainable, transparent, user-controlled dimensions; no sensitive inference without policy | UNVERIFIED — NOT ACCEPTED |
| AMMB-034 | Interest/likes | WS10 Match discovery | Planned | Idempotent action, reciprocal interest, anti-spam, notification, block exclusion | UNVERIFIED — NOT ACCEPTED |
| AMMB-035 | Introduction lifecycle | WS11 Introduction lifecycle | Partial | Request, recipient decisions, Wali review gate, constrained transitions, meeting date and close; mutual meeting confirmation/supervised scheduler remains | UNVERIFIED — NOT ACCEPTED |
| AMMB-036 | Saved searches | WS10 Match discovery | Planned | Tenant-scoped, private, notification preference, expiry | UNVERIFIED — NOT ACCEPTED |
| AMMB-037 | Block | WS15 Safety/moderation | Foundation, unverified | Block/unblock, discovery/inbox exclusion, new contact denial, close prior introductions, revoke linked Wali relationship and audit; safety policy tests/appeals remain | UNVERIFIED — NOT ACCEPTED |
| AMMB-038 | Match privacy | WS10 Match discovery | Planned | No indexing, scraping controls, private fields, rate limits, consent logs | UNVERIFIED — NOT ACCEPTED |
| AMMB-039 | Wali invitation | WS12 Wali/family | Foundation | Email invitation, matching email, consent timestamp, revoke and audit; expiry and identity/relationship verification remain | UNVERIFIED — NOT ACCEPTED |
| AMMB-040 | Wali acceptance | WS12 Wali/family | Implemented (unverified) | Invite acceptance; verify identity and relationship as configured | UNVERIFIED — NOT ACCEPTED |
| AMMB-041 | Wali revocation | WS12 Wali/family | Implemented (unverified) | Either linked party can revoke; relationship status/access checks stop; integration test and notifications remain | UNVERIFIED — NOT ACCEPTED |
| AMMB-042 | Multiple guardians | WS12 Wali/family | Planned | Configurable roles, consent/approval policy, no overbroad access | UNVERIFIED — NOT ACCEPTED |
| AMMB-043 | Wali visibility/access policy | WS12 Wali/family | Planned | Transparent access list; no silent message surveillance; user consent controls | UNVERIFIED — NOT ACCEPTED |
| AMMB-044 | Wali review | WS12 Wali/family | Partial | Explicit review-request state, linked Wali decision and recipient acceptance gate; policy/edge-case tests remain | UNVERIFIED — NOT ACCEPTED |
| AMMB-045 | Community matchmaker | WS12 Wali/family | Partial role | Assignment, scoped cases, workflow, confidentiality, notes and audit | UNVERIFIED — NOT ACCEPTED |
| AMMB-046 | Family introduction scheduling | WS12 Wali/family | Planned | Availability, time zone, participant consent, reminders and cancellation | UNVERIFIED — NOT ACCEPTED |
| AMMB-047 | Chaperoned messaging | WS13 Communication | Planned | Optional, transparent participant; access authorization and removal/revocation | UNVERIFIED — NOT ACCEPTED |
| AMMB-048 | Family/mediator meeting | WS12 Wali/family | Planned | Scheduling, secure notes, retention, scoped visibility | UNVERIFIED — NOT ACCEPTED |
| AMMB-049 | Revert/no-Wali support | WS12 Wali/family | Planned | Approved mediator/community process, safety and accessibility without exclusion | UNVERIFIED — NOT ACCEPTED |
| AMMB-050 | Manual identity/community verification | WS14 Verification | Partial | Case request/review exists; workflow, audit, appeals, expiration | UNVERIFIED — NOT ACCEPTED |
| AMMB-051 | ID/selfie vendor | WS14 Verification | Planned | Provider privacy review, data processing terms, deletion, exact badge semantics | UNVERIFIED — NOT ACCEPTED |
| AMMB-052 | Community references | WS14 Verification | Partial | Consent, reference contact privacy, review process, anti-coercion controls | UNVERIFIED — NOT ACCEPTED |
| AMMB-053 | Verification badge | WS14 Verification | Partial | Explicit exact check, status/expiry and appeal; no unsupported claims | UNVERIFIED — NOT ACCEPTED |
| AMMB-054 | Report | WS15 Safety/moderation | Implemented (unverified) | Report category and description, moderation queue, scoped review | UNVERIFIED — NOT ACCEPTED |
| AMMB-055 | Block/report action from profile/chat | WS15 Safety/moderation | Planned | Block, report, safety confirmation, anti-retaliation controls | UNVERIFIED — NOT ACCEPTED |
| AMMB-056 | Moderation case management | WS15 Safety/moderation | Planned | Assignment, priority, evidence, sanctions, appeal, closure and retention | UNVERIFIED — NOT ACCEPTED |
| AMMB-057 | Abuse/scam prevention | WS15 Safety/moderation | Planned | Rate limiting, anti-scraping, fraud signals, review, user education | UNVERIFIED — NOT ACCEPTED |
| AMMB-058 | Incident response | WS15 Safety/moderation | Planned | Incident roles, escalation, evidence preservation, notification, runbook | UNVERIFIED — NOT ACCEPTED |
| AMMB-059 | Staff access governance | WS15 Safety/moderation | Planned | Least privilege, staff MFA, access review, sensitive-record audit | UNVERIFIED — NOT ACCEPTED |
| AMMB-060 | Chat | WS13 Communication | Planned | Secure conversations, participants, tenant scope, retention, reporting, block | UNVERIFIED — NOT ACCEPTED |
| AMMB-061 | Wali/chaperone participant | WS13 Communication | Planned | Invite, visible consent, permission boundary, revoke, participant audit | UNVERIFIED — NOT ACCEPTED |
| AMMB-062 | Message notifications | WS13 Communication | Planned | Privacy-safe previews, per-channel preferences, tenant templates | UNVERIFIED — NOT ACCEPTED |
| AMMB-063 | Voice/video calls | WS13 Communication | Planned | Provider adapter, no number exposure by default, safety controls, consent, logs minimized | UNVERIFIED — NOT ACCEPTED |
| AMMB-064 | Voice notes/profile media | WS21 Media/storage | Planned | Upload controls, consent, storage lifecycle and access policy | UNVERIFIED — NOT ACCEPTED |
| AMMB-065 | Photo blur/hidden gallery | WS21 Media/storage | UI concept only | Private storage, consent ledger, per-person grant, expiry/revoke, signed URLs | UNVERIFIED — NOT ACCEPTED |
| AMMB-066 | Screenshot protection | WS21 Media/storage | Planned/research | Platform-dependent; no absolute protection promises; watermark/notice where lawful | UNVERIFIED — NOT ACCEPTED |
| AMMB-067 | Secure file/document upload | WS21 Media/storage | Planned | Malware scanning, size/type validation, private storage, tenant/user scope | UNVERIFIED — NOT ACCEPTED |
| AMMB-068 | Media deletion/retention | WS21 Media/storage | Planned | Delete object versions/replicas, signed URL expiry, audit and policy | UNVERIFIED — NOT ACCEPTED |
| AMMB-069 | Chapter directory/create | WS16 Regional chapters | Implemented (unverified) | Tenant-scoped, active status, region, country, languages, currency | UNVERIFIED — NOT ACCEPTED |
| AMMB-070 | Chapter admins | WS16 Regional chapters | Partial | Tenant+chapter permission, assigned chapter checks on every route | UNVERIFIED — NOT ACCEPTED |
| AMMB-071 | Country localization | WS20 Localization | Planned | Country config, policy, civil/Islamic council info, consent and data transfer | UNVERIFIED — NOT ACCEPTED |
| AMMB-072 | Languages/translations | WS20 Localization | Planned | Translation keys, fallback, translation QA, RTL where needed | UNVERIFIED — NOT ACCEPTED |
| AMMB-073 | Currency/time zone | WS20 Localization | Metadata only | Display/formatting, service pricing, dates, timezone conversion | UNVERIFIED — NOT ACCEPTED |
| AMMB-074 | Low-bandwidth mobile | WS20 Localization | Planned | Responsive, reduced payload, offline/poor-network graceful behavior | UNVERIFIED — NOT ACCEPTED |
| AMMB-075 | Nikah checklist | WS18 Nikah/Mahr | Implemented (unverified) | Tenant/country configurable templates, versioning, source/legal disclaimer | UNVERIFIED — NOT ACCEPTED |
| AMMB-076 | Mahr preparation | WS18 Nikah/Mahr | Implemented (unverified) | Private drafts, consent, version/history, no legal claim, sharing permission | UNVERIFIED — NOT ACCEPTED |
| AMMB-077 | Service catalog | WS19 Counseling | Planned | Tenant service offerings, providers, availability, localized details | UNVERIFIED — NOT ACCEPTED |
| AMMB-078 | Counseling | WS19 Counseling | Partial | Provider credentials, confidential access, notes separation, policies | UNVERIFIED — NOT ACCEPTED |
| AMMB-079 | Appointment | WS19 Counseling | Partial | Availability, timezone, transitions, notifications, cancellations, privacy | UNVERIFIED — NOT ACCEPTED |
| AMMB-080 | Events/seminars | WS17 Events | Partial | Event CRUD/list/register exists; waitlist, attendance, capacity-safe transaction, reminders | UNVERIFIED — NOT ACCEPTED |
| AMMB-081 | Community workshops | WS17 Events | Planned | Program/event templates, registration, participation privacy | UNVERIFIED — NOT ACCEPTED |
| AMMB-082 | Mosque/community partners | WS16 Regional chapters | Planned | Partner directory, approval, contracts, scope and service data | UNVERIFIED — NOT ACCEPTED |
| AMMB-083 | Tenant billing plans | WS23 Subscriptions/payments | Planned | Plans, price/currency/tax, invoicing, receipts, refunds, entitlement checks | UNVERIFIED — NOT ACCEPTED |
| AMMB-084 | Subscriptions | WS23 Subscriptions/payments | Planned | Upgrade/downgrade, renewal, cancellation, grace period, entitlements | UNVERIFIED — NOT ACCEPTED |
| AMMB-085 | Service payment | WS23 Subscriptions/payments | Planned | Provider adapters, country methods, webhook validation, refunds and reconciliation | UNVERIFIED — NOT ACCEPTED |
| AMMB-086 | Usage/quotas | WS23 Subscriptions/payments | Planned | Tenant metering, fair-use, limit warnings, resource protection | UNVERIFIED — NOT ACCEPTED |
| AMMB-087 | Notification center | WS22 Notifications | Planned | In-app, email, SMS/push, channel opt-in, tenant template, delivery retry | UNVERIFIED — NOT ACCEPTED |
| AMMB-088 | MAC global controls | WS02 Platform Admin Console | Partial | Tenant, roles, settings, feature flags, security controls, lifecycle | UNVERIFIED — NOT ACCEPTED |
| AMMB-089 | MAD tenant analytics | WS25 Analytics/MAD | Partial | Member, introduction, Wali, chapter, event, service, safety metrics | UNVERIFIED — NOT ACCEPTED |
| AMMB-090 | MAD platform analytics | WS25 Analytics/MAD | Planned | Privacy-thresholded aggregates, tenant cohort, usage, system health | UNVERIFIED — NOT ACCEPTED |
| AMMB-091 | Audit search/export | WS26 Audit/observability | Partial | Filters, permission, tenant, target, date, export, retention, tamper evidence | UNVERIFIED — NOT ACCEPTED |
| AMMB-092 | Support | WS24 Tenant operations | Planned | Tickets, knowledge base, tenant-aware support, escalation and privacy controls | UNVERIFIED — NOT ACCEPTED |
| AMMB-093 | Monitoring | WS26 Audit/observability | Planned | Metrics, tracing, correlation, alerting, dashboards, incident runbooks | UNVERIFIED — NOT ACCEPTED |
| AMMB-094 | Backup/restore | WS08 Deployment | Planned | Scheduled backup, restore tests, tenant-specific restore, deletion propagation | UNVERIFIED — NOT ACCEPTED |
| AMMB-095 | Data rights | WS04 Privacy and consent | Planned | Access, correction, export, deletion, consent withdrawal, legal hold | UNVERIFIED — NOT ACCEPTED |
| AMMB-096 | Custom domains | WS24 Tenant operations | Planned | DNS verification, TLS, tenant mapping, abuse controls | UNVERIFIED — NOT ACCEPTED |
| AMMB-097 | Dedicated data region | WS24 Tenant operations | Planned | Routing, contract, storage/log/backup residency, transfer safeguards | UNVERIFIED — NOT ACCEPTED |

## Reconciliation to the 26 tracked workstreams

| ID | Priority | Workstream | Round22 historical status | Remaining acceptance gate (Round22) |
|---|---|---|---|---|
| WS01 | P0 | Tenant registry/context | Foundation | Runtime verification, route negative tests, dedicated data tiers, tenant-aware storage/queues/caches |
| WS02 | P0 | Platform Admin Console | Foundation | MFA, permissions, audit review, support tooling |
| WS03 | P0 | Authentication | Implemented (unverified) | MFA/passkeys, delivery integration tests, distributed throttling, session inventory/UI revoke |
| WS04 | P0 | Privacy and consent | Partial | Field-level privacy, photo media grants/revoke/storage |
| WS05 | P0 | RBAC/permissions | Partial — central permission catalog added | Migrate full endpoint inventory, resource-level chapter authorization, runtime/negative tests, custom permission grants, MFA and separation-of-duties review |
| WS06 | P0 | Tenant data migration | Foundation | Backup/dry-run, owner validation, duplicates/index migration test, rollback |
| WS07 | P1 | Member onboarding/profile | Partial | Wizard, completeness, privacy preview, richer schema, verification/consent |
| WS08 | P1 | Match discovery | Partial | Compatibility, additional filters, pagination, saved searches, explainability |
| WS09 | P1 | Introduction lifecycle | Partial | Mutual confirmation, supervised scheduling, notifications, idempotency tests |
| WS10 | P1 | Wali/family | Partial | Expiry, relationship verification, multiple guardians, revoke notification, integration tests |
| WS11 | P1 | Communication | Planned | Chat, Wali participation, calls, message privacy, moderation, retention |
| WS12 | P1 | Verification | Partial | Provider adapter, appeal, expiry, credentialing, badge semantics, data minimization |
| WS13 | P1 | Safety/moderation | Foundation | Runtime tests, block appeal, evidence lifecycle, case assignment, sanctions, incident response |
| WS14 | P1 | Regional chapters | Partial | Scoped CRUD, localization, partner governance, chapter lifecycle |
| WS15 | P1 | Events | Partial | Edit/cancel, waitlist, attendance, reminders, API tests |
| WS16 | P1 | Nikah/Mahr | Partial | Localized/versioned checklists, share permissions, template governance |
| WS17 | P1 | Counseling | Partial | Credential verification, confidential notes, availability, lifecycle, privacy |
| WS18 | P2 | Localization | Planned | Translations, RTL, locale formatting, country policy, legal review |
| WS19 | P2 | Media/storage | Planned | Private upload, malware scan, consent, signed URLs, revoke/delete, tenant storage isolation |
| WS20 | P2 | Notifications | Planned | Email/SMS/push/in-app, tenant templates, opt-in, delivery and retries |
| WS21 | P2 | Subscriptions/payments | Planned | Plans, entitlements, usage, payment provider, webhook, refund, billing and tax |
| WS22 | P2 | Tenant operations | Partial | Tenant offboarding, export/delete, custom domain, quotas, data residency, dedicated tiers |
| WS23 | P2 | Analytics/MAD | Partial | Platform/tenant analytics, privacy thresholds, funnels, safety, billing, alerts |
| WS24 | P2 | Audit/observability | Partial | Structured logs, correlation, metrics, tamper-evidence, alerts, retention |
| WS25 | P0 | Testing/release | Not verified | Build, unit/integration/E2E, tenant isolation, security, accessibility, UAT, backup restore |
| WS26 | P0 | Deployment | Scaffold | TLS, secrets, production DB, monitoring, backup, security scanning, staging/prod runbooks |

**Workstream totals:** P0 = 8; P1 = 11; P2 = 7; total = 26. The requirement table assigns each of the 97 source requirements one primary workstream. Cross-cutting controls may be linked secondarily without double-counting.

## Master roadmap — seven phases

| Roadmap phase | Evidence-based status (Round22) | Reason / remaining work |
|---|---|---|
| Phase 1 — Foundation and UI prototype | Partially implemented; not release-verified | undefined |
| Phase 2 — Database and identity | Partially implemented; runtime blocked | undefined |
| Phase 3 — Matchmaking and privacy | Partially implemented | undefined |
| Phase 4 — Wali, family and community | Partially implemented | undefined |
| Phase 5 — MAC and MAD | Partially implemented | undefined |
| Phase 6 — Services and monetization | Partially implemented | undefined |
| Phase 7 — Testing, deployment and launch | Not complete; production NO-GO | undefined |

## Candidate source and verification evidence

The following evidence is candidate-specific and must not be mistaken for canonical-main acceptance:

- Round20 candidate: source manifest reported 234/234 files verified; historical offline suite 244/244 and 70 syntax checks. These results apply only to that exact archived candidate.
- Round23 candidate: historical fresh replay 246/246 offline tests and 71 syntax checks; build remained blocked by missing `vite/client` type definitions; runtime preflight 0/15.
- Candidate route/model inventory: 106 explicit API route declarations and 26 Mongoose model declarations were reported for the relevant candidate snapshot. These are not counts of the 97 requirements or 26 workstreams.
- Source lineage: 85 source archives were inventoried; 143 normalized paths diverged. Round20 and Iteration16 had 66 divergent shared paths in their pairwise comparison. These source snapshots must not be overlaid.
- Round24 is documented as the earliest missing source patch after Round23; Round28 parent is missing; Round29 manifest declares eight changed files but only two are preserved. Round31–38 cannot safely be replayed directly on Round23 without the missing intermediate chain.
- PR #43 preserves two Round29 source files in a recovery-only path. PR #45 inventories 63 audit invocations but is documentation-only. Neither integrates the full application.

### Per-requirement source evidence still required

For each AMMB ID, attach: candidate archive/branch, exact source path(s), blob SHA-256, archive SHA-256, parent/patch lineage, implementation coverage, security/privacy implications, automated/manual acceptance tests, exact test command/result, environment, reviewer and canonical integration commit (if any). Where multiple files jointly implement one requirement, list every file. Where a source file covers multiple requirements, name every affected ID in its evidence.

Do not infer source paths from feature names. Do not claim a requirement is implemented merely because a candidate test exists or a workstream status says “Implemented (unverified)”.

## Legacy aggregate classifications — separate reconciliation dimension

The later `docs/IMPLEMENTATION_STATUS.md` reports a different summary classification of 15 candidate-source implemented/runtime-unverified, 12 foundation, 25 partial, 40 planned, 2 release gates and 3 prototype/concept/metadata (97 total). This is not the same as the original backlog's per-row historical labels reproduced above. The two taxonomies must be reconciled row by row against the exact candidate source; they must not be mixed or forced to match.

## Known blockers and release gates

- Canonical `main` remains documentation/recovery governance only; no canonical application manifest, frontend/backend application tree or dependency lockfile was present in the latest inspected repository state.
- Source selection is blocked by divergent archives and missing patch payloads. Preserve all candidates; no blind overlay, guessed patch reconstruction or date-based promotion.
- Reproducible dependency installation and clean frontend/backend build remain blocked (historical npm registry access failures and missing Vite/Node type definitions).
- MongoDB/API runtime, live tenant/chapter negative tests, browser E2E/accessibility, privacy erasure executor and backup propagation, malware scanner runtime, provider integrations, deployment, monitoring and restore drills remain unverified.
- Branch protection/required checks must be confirmed by a repository administrator; previous protection reads returned HTTP 403.
- MAC demo-data lifecycle requires server-enforced enable/disable, reversible show/hide, tenant/batch-scoped deletion, complete model and evidence-object cleanup, durable audit receipts and zero-remnant verification.
- Security-sensitive audit persistence must be transactional or use a durable outbox; swallowed audit failures must not permit privileged actions to report success without durable evidence.

## Exit checklist

- [ ] All 97 rows have exact candidate path/hash mapping, owner, priority, dependencies and acceptance tests.
- [ ] The historical 15/12/25/40/2/3 classification is mapped to these same 97 IDs or formally superseded.
- [ ] All 26 workstreams have current evidence-based status, owners, dependencies and release gates.
- [ ] All seven roadmap phases derive status from accepted requirement evidence.
- [ ] Provenance matrix covers every file in every candidate and every divergent path.
- [ ] Every accepted row links immutable source commit, test result, environment, timestamp and reviewer.
- [ ] Roadmap, module counts and dashboard metrics are generated from this register rather than manually duplicated.
- [ ] No green release state while any P0 security, privacy, tenancy, build, runtime or operational gate remains open.

## Change log

- v1.0: Initial normalized parent-level register (superseded; titles were not sourced verbatim from the original backlog).
- v1.1: Replaced invented labels with the exact 97 original backlog requirements and acceptance criteria; mapped each to the 26 Round22 workstreams; added the seven roadmap phases and candidate evidence boundaries.
