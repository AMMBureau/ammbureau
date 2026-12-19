# Round212 — recovered application source-surface inventory (19 Dec 2026)

## Purpose

Record a fresh, reproducible inventory of the Round23 recovered application candidate so source integration can be planned against actual code surfaces rather than assumptions. This is a source inventory, not a claim that the candidate is integrated into canonical `main` or production-ready.

## Source and provenance

- Candidate workspace inspected: `/mnt/data/ammb-recovery/r23/ammb-round21-next`.
- Round23 archive SHA-256 recorded by the prior archive revalidation: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.
- Candidate package: React 18.3.1, Vite 6.0.7, TypeScript 5.7.3; `npm run build` cannot progress until dependencies are installed. The current environment's registry DNS preflight is recorded in Round211.
- Counts below are from direct filesystem enumeration and static route-registration pattern counting; they are not runtime route discovery.

## Measured source surface

| Area | Observed candidate surface |
|---|---:|
| Frontend application entry | `src/App.tsx` (102 physical lines; highly compressed JSX) |
| Frontend application bootstrap | `src/main.tsx` |
| Frontend API and tenant clients | `src/lib/api.ts`, `src/lib/tenant.ts`, `src/lib/apiPathSafety.mjs` plus declaration |
| Reusable frontend components | 3: `EmptyState`, `StatCard`, `StatusBadge` |
| Navigation destinations declared in `App.tsx` | 15 |
| Express route registrations in `server/index.ts` | 106 static `app.get/post/put/patch/delete` matches |
| Mongoose model files | 26 |
| Server `.mjs` service/security modules | 20 |
| Offline/security test scripts | Multiple dedicated scripts under `scripts/`; exact aggregate results are separately recorded in Round209 |

### Frontend navigation destinations observed

- Dashboard / overview
- Member profile
- Match discovery
- Introductions
- Wali & family
- Verification
- Safety reports
- Moderation workspace
- Nikah & services
- Regional chapters
- Events
- Master Admin Console (MAC)
- Platform administration
- Audit log
- Master Admin Dashboard (MAD)

The presence of a navigation destination does not establish that its complete workflow is implemented, accessible, authorized correctly, or connected to a live API.

### Backend model files observed

`Account`, `Appointment`, `AuditLog`, `AuthToken`, `Block`, `Chapter`, `ConsentRecord`, `DataRightsRequest`, `ErasureLegalHold`, `ErasurePlan`, `ErasureReceipt`, `Event`, `Introduction`, `MahrAgreement`, `Member`, `ModerationAppeal`, `ModerationCase`, `ModerationEvidence`, `NikahChecklist`, `NotificationOutbox`, `NotificationPreference`, `Report`, `SavedSearch`, `Tenant`, `VerificationCase`, `WaliRelationship`.

### Server modules observed

`accountRoleChapterCommit.mjs`, `backupPropagation.mjs`, `blockLimit.mjs`, `disposableErasureExecutor.mjs`, `erasurePolicy.mjs`, `erasureReceipt.mjs`, `evidenceStorage.mjs`, `moderationAppealClaim.mjs`, `moderationAppealDecision.mjs`, `moderationAppealDecisionCommit.mjs`, `moderationAppealSubmission.mjs`, `moderationEnforcementCompensation.mjs`, `moderationEvidenceUploadCompensation.mjs`, `moderationReportCaseCreation.mjs`, `moderationSuspensionExpiry.mjs`, `notificationLease.mjs`, `retentionLifecycle.mjs`, `routeRateLimiter.mjs`, `security.mjs`, `tenantQuerySafety.mjs`.

## Material findings and integration implications

1. The recovered candidate is not merely a frontend mock-up: it contains an application shell, API/tenant clients, 106 statically registered Express route handlers, 26 data models and a set of dedicated service/security modules.
2. The frontend is highly compressed into a small number of files and has only three separately extracted reusable components in `src/components`. The 15 navigation entries must therefore be audited against actual page content, API calls, role gates, empty/error/loading states, responsive behavior and accessibility—not counted as 15 complete modules.
3. Static route count is not an endpoint acceptance count. It does not prove route reachability, authentication, authorization, tenant isolation, validation, audit durability, or correct database effects.
4. The shared audit helper in both Round23 and Iteration16 candidates catches `AuditLog.create` failures and only warns. Critical state transitions can therefore remain non-atomic with their audit trail. Track and remediate under issue #32; do not claim audit integrity from route inventory or offline contract totals.
5. The Round20/Round23 product lineage and Iteration16 security lineage still require semantic reconciliation. Preserve both; do not replace one candidate wholesale with the other. See the Round207 decision register and issue #54.
6. This inventory does not map all 97 authoritative requirements to source paths. That traceability task remains open under issue #47.

## Required next implementation sequence

1. Freeze and checksum all candidate inputs; retain archive provenance.
2. Build a file-by-file, behavior-level reconciliation matrix for Round20, Round23 and Iteration16, including tests and security-control disposition.
3. Integrate the complete application on an isolated branch; do not upload a partial tree to `main`.
4. Resolve registry/mirror access, install from a trusted source, generate and review a real lockfile, then pass clean frontend and server builds.
5. Add source-level and MongoDB replica-set tests for critical audit atomicity, uniqueness/concurrency, CSRF, tenant aggregation, proxy trust and CSP.
6. Verify authenticated API and browser workflows for all 15 navigation destinations and map every authoritative requirement to source and acceptance evidence.
7. Only then proceed to staging, MAC vault/provider adapters, Telegram provisioning, autonomous-agent lifecycle, backup/restore and production release gates.

## Verification boundary

- Verified here: candidate files and named modules exist; static route registrations and model/module counts were enumerated.
- Not verified here: clean dependency install, full build, runtime route behavior, MongoDB behavior, live authentication, browser E2E, MAC/Telegram/provider integrations, autonomous-agent lifecycle, deployment or production readiness.
- Candidate-only offline test totals remain in [Round209](./ROUND209_INDEPENDENT_OFFLINE_CANDIDATE_TEST_RERUN_2026-12-19.md); npm registry/cache evidence remains in [Round211](./ROUND211_NPM_REGISTRY_AND_CACHE_PREFLIGHT_2026-12-19.md).

**Release decision: Production NO-GO.** This report is evidence for integration planning, not release approval.
