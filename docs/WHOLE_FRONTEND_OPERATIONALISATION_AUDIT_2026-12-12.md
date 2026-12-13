# AMMB Whole-Frontend Operationalisation Audit

**Updated:** 12 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Purpose:** Maintain an evidence-based, whole-product frontend completion register without confusing isolated candidate work with canonical integration.

## 1. Authoritative baseline and correction

The first draft of this audit inspected a Round20 + Round23 candidate. That is now a historical baseline, **not the latest frontend candidate**.

The repository's current recovery record identifies:
- **Round164** as the latest verified source-lineage/runtime evidence report.
- **Round153** as the latest recorded frontend candidate.
- Round153 extracted `src/components/NotificationInboxPanel.tsx` from the monolithic app and preserved inbox refresh, unread count, individual-read and mark-all-read callbacks.
- Round153 archive SHA-256: `60449dd7180455e5a26247c1ea6c8a0afa1d01cf6df540d5f462580be521c3bc`.
- Round153 offline suite: **282 passed, 0 failed, 0 skipped**; focused frontend contracts: **16 passed**; JavaScript syntax checks: **76 passed**.
- Round164 independently verified the Round20 parent archive and Round23 patch lineage, with **246 offline tests** and **71 JavaScript syntax checks** on a fresh Round23 extraction. Round164 does not validate Round153's later source lineage.

**Canonical `main` still does not contain the integrated application source tree.** The Round153 frontend candidate remains isolated. The Round20/Round23 lineage verification is not proof of the later Round145–153 frontend archive lineage.

## 2. Build and runtime evidence

- TypeScript/Vite production build: **blocked** by `TS2688: Cannot find type definition file for 'vite/client'`.
- Project dependencies and a trusted package lockfile are unavailable in the recorded environment.
- npm registry DNS previously returned `ECONNREFUSED`; a lockfile-generation/install attempt timed out. No lockfile has been fabricated.
- Latest recorded runtime preflight: **0/15 passed; 15 blocked**.
- Browser E2E, visual regression, live API/MongoDB, live tenant isolation, live privacy erasure, malware scanning, deployment and restore are **not verified**.
- Production decision: **NO-GO**; **0/97 requirements production-certified** in the latest repository status.

References:
- [Round164 source verification](recovery/ROUND164_ROUND20_ROUND23_SOURCE_VERIFICATION_2026-12-11.md)
- [Round153 frontend audit](recovery/FRONTEND_WHOLE_PROJECT_AUDIT_ROUND153.md)
- [Canonical recovery status](../RECOVERY_STATUS.md)

## 3. Frontend scope register

The complete product frontend must cover all of the following. "Present in candidate" means a source/UI surface has been reported; it does not mean the workflow is integrated or runtime-verified.

| Product area | Latest known candidate evidence | Operational acceptance still required |
|---|---|---|
| Authentication and onboarding | Auth screen extraction reported in Round149 | Browser-tested registration, tenant selection, 18+ gate, verification, reset, MFA/recovery and session lifecycle |
| Member dashboard | Overview extracted in Round152 | Live data, role-aware states, onboarding completion and resilient empty/error/loading states |
| Member profile and privacy | Existing profile/privacy flows | Full lifecycle, visibility preview, consent, export/deletion request tracking and accessibility |
| Discovery and matching | Existing discovery surface | Search/filter/sort/pagination, saved searches, consent, block/report and tenant-safe results |
| Introductions | Existing introduction surface | Request/withdraw/accept/decline lifecycle and notifications |
| Wali/family | Existing invitations/relationship surface | Consent-scoped invitations, verification, revocation and audit history |
| Private messaging | No complete integrated conversation workflow certified | Inbox, secure conversation lifecycle, moderation/report/block, delivery/read states and privacy controls |
| Voice/video | No complete integrated workflow certified | Provider integration, consent, device permissions, safety and failure/retry UX |
| Private media/gallery | Not fully evidenced | Secure upload/review, scoped visibility, consent-based reveal/revoke and malware controls |
| Verification | Existing verification surface | Safe evidence upload, review/resubmission, status and audit trail |
| Safety/reporting | Existing safety report surface | Member reporting, blocking, triage, escalation and status tracking |
| Moderation/appeals | Moderation workspace extracted in Round151 | End-to-end queue, assignment, evidence review, step-up, enforcement, independent appeal and tenant isolation |
| Nikah/services | Existing checklist/Mahr/appointment surface | Service discovery, booking, cancellation and provider-side lifecycle |
| Provider/counselor portal | No complete portal certified | Provider profile, availability, scoped client records, appointments and safeguarding |
| Chapters | Existing chapter surface | Tenant/chapter lifecycle, scoped membership and delegated administration |
| Events | Existing event surface | Organizer lifecycle, capacity, registration, cancellation and attendee communications |
| Billing/subscriptions | No complete billing workflow certified | Plans, checkout, receipts, renewal, failure, refund and entitlement UX |
| Notifications | Inbox component extracted in Round153 | Delivery-provider reliability, preferences, retry, real-time/polling, unread state and accessibility |
| Support/incidents | No complete support workspace certified | Case intake, ownership, escalation, member updates and audit |
| MAC | Demo-data panel extracted in Round150; MAC controls remain candidate-only | Safe lifecycle controls, confirmation, audit, environment-variable governance and Vercel sync |
| MAD | Analytics surface reported in earlier candidate | Live/scoped metrics, freshness, export, error states and authorization |
| Platform/tenant administration | Tenant administration surface reported | Tenant provisioning/suspension, branding, domains, region, entitlements and lifecycle |
| Audit/compliance | Audit surface reported | Searchable, tamper-evident, scoped event history and export controls |
| Localization/RTL | Full acceptance not evidenced | Translation catalogs, locale-aware formatting and RTL visual tests |
| Accessibility/responsive | Navigation/accessibility contracts reported in Rounds145–153 | Browser keyboard/screen-reader/contrast/reduced-motion/mobile acceptance |
| Security/tenant boundaries | Source-level contracts exist | Negative role/tenant tests across APIs, files, exports, queues, billing and analytics |

## 4. Componentisation already reported in the frontend candidate lineage

- Round145: navigation registry and accessibility baseline.
- Round146: shared workspace header.
- Round147: role-aware sidebar.
- Round148: authenticated topbar.
- Round149: authentication screen.
- Round150: MAC demo-data panel.
- Round151: moderation workspace.
- Round152: member overview workspace.
- Round153: notification inbox panel.

These are candidate-lineage reports. The archive sequence and parent hashes from Round145–153 still need independent recovery and verification before source integration. Do not reconstruct missing rounds by copying snippets or blindly overlaying snapshots.

## 5. P0 work order to minimize rework

1. **Recover and verify the exact Round145–153 archive chain**, manifests and parent hashes; identify any later frontend candidate beyond Round153. Compare against the Round20/23 source and every relevant patch; preserve provenance.
2. Build a clean, reproducible integration workspace from the newest fully verified candidate. Resolve security-sensitive auth, tenant, privacy, moderation and environment conflicts explicitly.
3. Restore registry/cache access and dependency availability. Generate a lockfile only from a successful, reproducible package resolution; do not invent versions or lock data.
4. Run TypeScript checks and frontend production build; fix all real compile/type/lint failures.
5. Continue componentisation into feature modules and typed API contracts while preserving role/tenant authorization and existing test coverage.
6. Implement missing communication, media, provider, billing, support, localization and accessibility workflows.
7. Add browser E2E and role/tenant-negative tests for every workflow, including loading, empty, validation, success, failure, retry and permission-denied states.
8. Integrate through a reviewed application-source PR only after provenance and build gates pass. Verify the exact merged commit/tree.
9. Stage against disposable services, complete security/privacy/backup/restore tests, and only then reconsider release.

## 6. Release rule

A page is not operational merely because it renders or calls an endpoint. Each workflow needs UI, API, authorization, tenant isolation, failure handling, accessibility and browser evidence. No production deployment is authorized by this audit. **Production remains NO-GO until all required gates pass.**


## 7. Current GitHub integration map (rechecked 12 December 2026)

| PR | Branch/workstream | Current disposition | Frontend implication |
|---|---|---|---|
| [#85](https://github.com/AMMBureau/ammbureau/pull/85) | `frontend/recovery-integration-bootstrap` | Open, draft, mergeable; foundation only | Adds a separate React/Vite shell under `frontend/`; role selector is preview-only, module links are not the recovered operational app. Keep separate until source reconciliation and build gates pass. |
| [#87](https://github.com/AMMBureau/ammbureau/pull/87) | `backend/p0-tenant-query-guard-main` | Open, draft, mergeable; tenant middleware/model registration | Backend security foundation only; no complete frontend or live MongoDB proof. |
| [#88](https://github.com/AMMBureau/ammbureau/pull/88) | `backend/p0-member-discovery-privacy` | Open, draft, mergeable; based on #87 | Privacy projection/consent primitives and contract tests; route/bootstrap integration and member-facing consent controls remain outstanding. |
| [#89](https://github.com/AMMBureau/ammbureau/pull/89) | `audit/whole-frontend-operationalisation-2026-12-12` | This documentation audit PR | Records the completion register and evidence boundary; it does not add application source. |

Do not merge #85 as a complete frontend. Do not treat #87/#88 passing focused workflows as complete tenant-safe discovery. Each remains draft because its integration scope is incomplete. The canonical branch still lacks an integrated `frontend/`, `src/`, `server/` or `apps/` application tree.
