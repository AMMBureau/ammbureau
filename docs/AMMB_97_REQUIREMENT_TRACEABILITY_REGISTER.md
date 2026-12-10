# AMMB 97-Requirement Implementation Traceability Register

**Version:** 1.0 initial normalized baseline. **Release:** NO-GO. **Purpose:** individually track every requirement and reconcile it to 26 workstreams and recovered source evidence.

## Evidence rules

The existing status report supplies aggregate classifications (15 candidate-source implemented/runtime-unverified, 12 foundation, 25 partial, 40 planned, 2 release gates, 3 prototype/concept/metadata) but does not reliably map those classifications to individual IDs. The requirement titles below are a normalized decomposition of the documented product/workstream scope, not a claim that the legacy report contained these exact titles. Therefore every row starts **UNVERIFIED — NOT ACCEPTED**; do not distribute the aggregate counts across rows by guesswork.

Acceptance requires an exact canonical source path and immutable commit, row-specific acceptance criteria, automated/manual test result, environment/runtime evidence, and reviewer. Offline tests from Round20, Round23, Iteration16 or other isolated candidates are candidate-specific and cannot be attributed to canonical main. Candidate source, integrated source, runtime-verified, and production-accepted are distinct states.

## Status vocabulary

- **UNVERIFIED — NOT ACCEPTED:** no complete row-level evidence bundle.
- **CANDIDATE SOURCE — UNVERIFIED:** exact candidate source exists; integration/runtime acceptance outstanding.
- **INTEGRATED — NOT RUNTIME VERIFIED:** on canonical branch; live acceptance outstanding.
- **RUNTIME VERIFIED — NOT RELEASED:** controlled acceptance passed; release gates remain.
- **ACCEPTED:** all row-specific criteria and release controls passed.
- **BLOCKED:** named dependency prevents safe implementation or verification.

## Individually numbered requirements

| ID | Requirement | Primary workstream | Status | Acceptance evidence required |
|---|---|---|---|---|
| AMMB-001 | Tenant identity/registry | WS01 Tenant registry/context | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-002 | Provisioning | WS01 Tenant registry/context | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-003 | Status lifecycle | WS01 Tenant registry/context | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-004 | Request context | WS01 Tenant registry/context | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-005 | Tenant config | WS01 Tenant registry/context | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-006 | MAC access boundary | WS02 Platform Admin Console / MAC | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-007 | Tenant administration | WS02 Platform Admin Console / MAC | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-008 | Platform configuration | WS02 Platform Admin Console / MAC | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-009 | Demo enable/disable | WS02 Platform Admin Console / MAC | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-010 | Demo show/hide | WS02 Platform Admin Console / MAC | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-011 | Registration/verification | WS03 Authentication | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-012 | Login/logout | WS03 Authentication | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-013 | Password reset/change | WS03 Authentication | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-014 | Session revocation | WS03 Authentication | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-015 | MFA/recovery | WS03 Authentication | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-016 | Consent ledger | WS04 Privacy/consent | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-017 | Field visibility consent | WS04 Privacy/consent | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-018 | Sensitive discovery opt-in | WS04 Privacy/consent | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-019 | Data export | WS04 Privacy/consent | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-020 | Deletion request/cancel | WS04 Privacy/consent | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-021 | Permission catalog | WS05 RBAC/permissions | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-022 | Role assignment | WS05 RBAC/permissions | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-023 | Route authorization | WS05 RBAC/permissions | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-024 | Tenant-scoped staff roles | WS05 RBAC/permissions | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-025 | Legacy ownership inventory | WS06 Tenant data migration | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-026 | Tenant backfill | WS06 Tenant data migration | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-027 | Malformed ownership fail-closed | WS06 Tenant data migration | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-028 | Dependency lockfile/install | WS07 Testing/release | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-029 | Frontend/backend builds | WS07 Testing/release | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-030 | API integration contracts | WS07 Testing/release | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-031 | Tenant/chapter negative tests | WS07 Testing/release | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-032 | Environment/secrets | WS08 Deployment/operations | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-033 | TLS deployment | WS08 Deployment/operations | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-034 | Monitoring/incident response | WS08 Deployment/operations | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-035 | Backup/restore drills | WS08 Deployment/operations | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-036 | Onboarding workflow | WS09 Member onboarding/profile | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-037 | Profile CRUD/completeness | WS09 Member onboarding/profile | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-038 | Profile privacy | WS09 Member onboarding/profile | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-039 | Account lifecycle | WS09 Member onboarding/profile | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-040 | Search/filter | WS10 Match discovery | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-041 | Compatibility matching | WS10 Match discovery | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-042 | Saved searches | WS10 Match discovery | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-043 | Likes/interests | WS10 Match discovery | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-044 | Request/response | WS11 Introduction lifecycle | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-045 | State/expiry | WS11 Introduction lifecycle | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-046 | Mutual consent | WS11 Introduction lifecycle | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-047 | Invitation/acceptance | WS12 Wali/family | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-048 | Identity/relationship verification | WS12 Wali/family | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-049 | Multiple guardians | WS12 Wali/family | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-050 | Review/revocation | WS12 Wali/family | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-051 | Chaperoned messaging | WS13 Communication | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-052 | Real-time chat | WS13 Communication | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-053 | Voice/video | WS13 Communication | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-054 | Reporting/retention | WS13 Communication | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-055 | Verification request | WS14 Verification | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-056 | Secure document submission | WS14 Verification | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-057 | Review/decision audit | WS14 Verification | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-058 | Report/block | WS15 Safety/moderation | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-059 | Case intake/triage | WS15 Safety/moderation | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-060 | Assignment/separation of duties | WS15 Safety/moderation | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-061 | Evidence encryption/scanning/quarantine | WS15 Safety/moderation | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-062 | Enforcement/appeal/reviewer | WS15 Safety/moderation | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-063 | SLA/suspension expiry | WS15 Safety/moderation | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-064 | Chapter administration | WS16 Regional chapters | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-065 | Chapter membership/permissions | WS16 Regional chapters | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-066 | Chapter isolation | WS16 Regional chapters | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-067 | Event lifecycle | WS17 Events | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-068 | Registration/capacity/waitlist | WS17 Events | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-069 | Attendance/reminders/cancellation | WS17 Events | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-070 | Nikah checklist | WS18 Nikah/Mahr | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-071 | Mahr draft lifecycle | WS18 Nikah/Mahr | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-072 | Nikah privacy/access | WS18 Nikah/Mahr | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-073 | Provider credentials | WS19 Counseling | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-074 | Appointment scheduling | WS19 Counseling | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-075 | Confidential records | WS19 Counseling | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-076 | Country/legal config | WS20 Localization | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-077 | Translations/fallback | WS20 Localization | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-078 | Currency/timezone | WS20 Localization | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-079 | Media upload/validation | WS21 Media/storage | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-080 | Consent reveal/revocation | WS21 Media/storage | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-081 | Object lifecycle/scanning/retention | WS21 Media/storage | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-082 | Preferences/consent | WS22 Notifications | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-083 | Inbox/read state | WS22 Notifications | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-084 | Provider dispatch/retries | WS22 Notifications | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-085 | Plans/entitlements | WS23 Subscriptions/payments | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-086 | Payments/receipts | WS23 Subscriptions/payments | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-087 | Refunds/quotas/metering | WS23 Subscriptions/payments | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-088 | Tenant settings/plans | WS24 Tenant operations | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-089 | Support/operations | WS24 Tenant operations | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-090 | Export/retention/offboarding | WS24 Tenant operations | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-091 | Platform dashboards | WS25 Analytics/MAD | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-092 | Tenant analytics isolation | WS25 Analytics/MAD | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-093 | Metric/export governance | WS25 Analytics/MAD | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-094 | Append-only audit integrity | WS26 Audit/observability | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-095 | Transactional outbox/failure handling | WS26 Audit/observability | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-096 | Audit search/export/retention | WS26 Audit/observability | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |
| AMMB-097 | Security telemetry/correlation | WS26 Audit/observability | UNVERIFIED — NOT ACCEPTED | Canonical path + commit; acceptance test; result; environment; reviewer |

## Reconciliation to the 26 workstreams

| Workstream | Requirement ID range | Count |
|---|---|---:|
| WS01 Tenant registry/context | AMMB-001–AMMB-005 | 5 |
| WS02 Platform Admin Console / MAC | AMMB-006–AMMB-010 | 5 |
| WS03 Authentication | AMMB-011–AMMB-015 | 5 |
| WS04 Privacy/consent | AMMB-016–AMMB-020 | 5 |
| WS05 RBAC/permissions | AMMB-021–AMMB-024 | 4 |
| WS06 Tenant data migration | AMMB-025–AMMB-027 | 3 |
| WS07 Testing/release | AMMB-028–AMMB-031 | 4 |
| WS08 Deployment/operations | AMMB-032–AMMB-035 | 4 |
| WS09 Member onboarding/profile | AMMB-036–AMMB-039 | 4 |
| WS10 Match discovery | AMMB-040–AMMB-043 | 4 |
| WS11 Introduction lifecycle | AMMB-044–AMMB-046 | 3 |
| WS12 Wali/family | AMMB-047–AMMB-050 | 4 |
| WS13 Communication | AMMB-051–AMMB-054 | 4 |
| WS14 Verification | AMMB-055–AMMB-057 | 3 |
| WS15 Safety/moderation | AMMB-058–AMMB-063 | 6 |
| WS16 Regional chapters | AMMB-064–AMMB-066 | 3 |
| WS17 Events | AMMB-067–AMMB-069 | 3 |
| WS18 Nikah/Mahr | AMMB-070–AMMB-072 | 3 |
| WS19 Counseling | AMMB-073–AMMB-075 | 3 |
| WS20 Localization | AMMB-076–AMMB-078 | 3 |
| WS21 Media/storage | AMMB-079–AMMB-081 | 3 |
| WS22 Notifications | AMMB-082–AMMB-084 | 3 |
| WS23 Subscriptions/payments | AMMB-085–AMMB-087 | 3 |
| WS24 Tenant operations | AMMB-088–AMMB-090 | 3 |
| WS25 Analytics/MAD | AMMB-091–AMMB-093 | 3 |
| WS26 Audit/observability | AMMB-094–AMMB-097 | 4 |

**Total: 97 requirements, 26 primary workstreams.** Each requirement has one primary workstream. Cross-cutting controls (tenant isolation, authorization, privacy, audit integrity, accessibility, observability and release assurance) must be linked as secondary controls without double-counting.

## Legacy aggregate status reconciliation

| Legacy classification | Reported count | Row-level attribution |
|---|---:|---|
| Candidate-source implemented, runtime unverified | 15 | Open: map only after candidate path/hash inspection |
| Foundation | 12 | Open: map only after candidate path/hash inspection |
| Partial | 25 | Open: map only after candidate path/hash inspection |
| Planned | 40 | Open: map only after candidate path/hash inspection |
| Release gate | 2 | Open: map to explicit acceptance gates |
| Prototype/concept/metadata | 3 | Open: map after UI/source inspection |
| **Total** | **97** | **Count reconciles; classification-to-ID mapping remains open** |

## Source recovery and candidate reconciliation controls

1. Preserve Round20, Round23, Iteration16 and all historical archives as immutable inputs.
2. Create a per-file provenance matrix: normalized path, candidate/branch, blob SHA-256, size, archive SHA-256, patch parent, changed/unchanged, semantic conflict and security impact.
3. Resolve all divergent shared paths before selecting canonical files; never overlay whole snapshots.
4. Round24 is documented as the earliest missing patch after Round23; Round28 parent and portions of Round29/later payloads are incomplete. Do not replay Round31–38 onto Round23 while intervening patches are missing.
5. PR #43 preserves two of eight Round29 files; exact copies are hash-verified but do not constitute the complete patch. PR #45 is documentation-only, not application-source integration.
6. No candidate may be promoted based only on date, file count or offline test count. Require lineage, complete inventory, secret scan, security review, clean install, builds and tests.

## Cross-cutting acceptance controls

For every applicable row, verify tenant/chapter isolation, least privilege, consent/privacy, audit integrity, abuse/rate limiting, accessibility, localization, retention/erasure, failure handling, monitoring and backup/restore. A shared test can support multiple rows only when each affected ID is named in its evidence.

## Known blockers carried forward

- Canonical application source is absent from main in the latest inspected state; root manifests, server/frontend trees and dependency lockfile are absent.
- Dependency installation/build blocked by registry/dependency access and missing type definitions (historical Vite and Node type-definition failures).
- MongoDB/API runtime, cross-tenant negative tests, browser E2E, erasure executor/backup propagation, malware-scanner runtime, production deployment and restore drills are unverified.
- Branch protection/required checks require administrator verification; prior API read returned HTTP 403.
- MAC demo lifecycle must include server-enforced enable/disable, reversible show/hide, tenant/batch-scoped deletion, complete model/evidence cleanup, durable audit receipts and zero-remnant verification.

## Exit checklist

- [ ] Owner, priority, dependencies, source mapping and acceptance criteria for all 97 rows.
- [ ] Legacy 15/12/25/40/2/3 classifications mapped to exact IDs or formally superseded.
- [ ] Per-file provenance matrix covers every candidate file and divergent path.
- [ ] Every accepted row links immutable commit, tests, environment, timestamp and reviewer.
- [ ] Roadmap, module counts and dashboard status generated from this register, not manually duplicated.
- [ ] No green release state while any P0 security, privacy, tenancy, build, runtime or operations gate remains open.

## Change log

- v1.0: Initial 97-ID baseline and 26-workstream crosswalk; explicitly separates historical aggregate counts from evidence-backed row status.
