# AMMB Whole-Frontend Operationalisation Audit

**Updated:** 13 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Purpose:** Maintain an evidence-based, whole-product frontend completion register without confusing isolated candidate work with canonical integration.

## 1. Authoritative baseline and correction

The first draft of this audit inspected a Round20 + Round23 candidate. That is a historical baseline, not the latest frontend candidate.

The repository's recovery record identifies:
- Round164 as the latest verified Round20/Round23 source-lineage report.
- Round153 as the latest named component-extraction candidate in the README history.
- Round153 extracted `src/components/NotificationInboxPanel.tsx`; its isolated candidate reported 282 offline tests, 16 focused frontend contracts and 76 JavaScript syntax checks.
- Round164 independently verified Round20/Round23 lineage, with 246 offline tests and 71 JavaScript syntax checks on a fresh Round23 extraction. Round164 does not validate later frontend archive lineage.

**Newer incremental frontend corrections are now recorded in issue #47 comments dated 13 December.** These improve a recovered candidate but do not establish a single complete, replayable source archive or canonical integration.

## 2. Latest incremental frontend evidence (13 December 2026)

The following changes have been reported in successive candidate ZIPs. The latest reported aggregate is **371 offline tests passed, 0 failed, 0 skipped** for the candidate snapshot used in the final Round #47 update. Individual archive test counts are snapshot-specific and must not be added together.

| Candidate correction | Reported change | Latest focused/full evidence | Remaining verification |
|---|---|---|---|
| Discovery family-background privacy | Removed family background from discovery cards while retaining it in private profile editor | 2 focused; full suite 347 | Backend response minimization and browser test |
| Moderation evidence download | Delayed object-URL revocation; safe bounded filenames | 2 focused; full suite 349 | Real browser download behavior |
| Discovery member actions | Use discoverable member document ID; tenant-scoped introduction/block/report resolution | 4 focused; full suite 353 | Authenticated HTTP/database tests |
| Discovery tenant isolation | Explicit tenant filter on both account pagination and member profile queries | 5 focused; full suite 354 | Live multi-tenant DB/browser negative tests |
| Moderation MFA step-up dialog | Replaced OTP prompt with accessible in-app dialog | 3 focused; full suite 357 | Focus trap, screen reader, live MFA |
| Password-change feedback | Replaced browser alert with in-app status feedback | 1 focused; full suite 358 | Browser UX and live session revocation |
| Demo-data deletion confirmation | Replaced native confirm with accessible destructive-action dialog | 2 focused; full suite 360 | Focus management, screen reader, live deletion |
| Legal-hold release dialog | Replaced native prompt; validates reason and prevents duplicate submission | 2 focused; full suite 362 | Browser accessibility and live authorization |
| Saved-discovery-search dialog | Replaced native prompt; bounded name, retains filters | 2 focused; full suite 364 | Browser accessibility and live API |
| Account-deletion request dialogs | Replaced native confirmations; clearly distinguishes request/cancel from actual erasure | 2 focused; full suite 366 | Browser accessibility and live privacy API |
| Discovery/Wali safety dialogs | Replaced remaining discovery/Wali confirm/prompt interactions; member block/report and Wali revoke flows | 3 focused; full suite 369; report says no confirm/prompt/alert remains in `src/App.tsx` | Browser focus/screen-reader and live API |
| Moderation transition rationale | Requires actual moderator reason for priority/status changes; resets stale drafts | 2 focused; full suite 371 | Browser accessibility and live API |

Archive checksums recorded in issue #47 for these successive patches:
- Family-background privacy: `4febf47580f9fa58203e8212832eeb162a7d893f30514c1d1cf3228b283ffb06`
- Evidence download lifecycle: `b064e43dbc759492355d48abbca4f044a199e47707fafebff3250bbc00454140`
- Discovery member actions: `fd262c9b3ab532aabbc105a4a087d42bfd40605834a2c4dce44a1d4369095337`
- Discovery tenant isolation: `bd61b48a81126cc98bcabecadd0a51bc2222f19dda39690d965d4a4917542822`
- Moderation step-up dialog: `3c6f672067f38482f79f13cb98ce66d728dd090094cf76a0cc9aaef9bdf87f5d`
- Password-change feedback: `b84b2f7d38eb12a94879a5f535a0665269ac0ab70290c1a67bc5a8ccb317780c`
- Demo deletion dialog: `29bcd29ac49b0c7f9cdebab8417122ea631593820c31a681330203aca4e295fc`
- Legal-hold release dialog: `d86c009e2f1decb49d905c7fe7256e942d8185a71b4d709cf15f97d31b2f5244`
- Saved-search dialog: `a7372522b7378587877de895e20bf2959d2c906ca5b72300e18ce62fbded8235`
- Account-deletion dialogs: `2c00211e4f022e26a831a5b2a975d1ee55bfdb5999678eb8c036a400c813d5b2`
- Discovery/Wali safety dialogs: `d845cea7859b92685cd873cd3e2d587c841f30a783186d27a1928144efc18a2f`
- Moderation rationale: `3b310e6e006fc8f9731bfeed1fdc18366b9ade692a9bb515e0fef7cc07791d39`

**Evidence limitation:** issue #47 describes these as separate recovered-candidate ZIPs; the candidate folder is not a Git worktree. The accessible Library search did not surface these ZIP payloads. Their hashes and test reports are recorded claims, not independently re-hashed/replayed in this audit. Do not concatenate patches or infer parent order from comment chronology.

## 3. Canonical build, runtime and release status

- Canonical `main` remains recovery/governance documentation, not an integrated runnable AMMB application. The application source tree is not present in the canonical branch.
- Production build remains blocked before compilation by missing `vite/client` types / unavailable frontend dependencies; no trusted lockfile has been produced. Do not fabricate one.
- Latest incremental offline source-contract result reported: **371 passed, 0 failed, 0 skipped** on the latest recovered candidate snapshot. This is not a browser test or canonical-main test.
- Live authenticated API, MongoDB, multi-tenant negative tests, browser E2E, focus-trap/screen-reader tests, visual regression, deployment and restore remain unverified.
- Production decision: **NO-GO**; 0/97 requirements production-certified.

## 4. Whole-project frontend completion register

The complete product frontend must cover all areas below. A reported source/UI surface does not mean the workflow is integrated or runtime-verified.

| Product area | Latest known candidate evidence | Operational acceptance still required |
|---|---|---|
| Authentication and onboarding | Auth screen extraction reported in Round149 | Browser-tested registration, tenant selection, 18+ gate, verification, reset, MFA/recovery and session lifecycle |
| Member dashboard | Overview extracted in Round152 | Live data, role-aware states, onboarding completion and resilient empty/error/loading states |
| Member profile and privacy | Profile/privacy flows; discovery family-background minimization correction | Full lifecycle, visibility preview, consent, export/deletion tracking and accessibility |
| Discovery and matching | Discovery action target-ID and tenant query corrections; safe dialogs; saved-search dialog | Browser workflows, backend projection, pagination/filter edge cases, live tenant-negative tests |
| Introductions | Discovery action correction resolves member document ID | Full request/withdraw/accept/decline lifecycle, idempotency and notifications |
| Wali/family | Wali safety dialogs and relationship revocation confirmations | Consent-scoped invitations, verification, revocation, notification and audit history |
| Private messaging | No complete integrated conversation workflow certified | Inbox, secure conversation lifecycle, moderation/report/block, delivery/read states and privacy controls |
| Voice/video | No complete integrated workflow certified | Provider integration, consent, device permissions, safety and failure/retry UX |
| Private media/gallery | Not fully evidenced | Secure upload/review, scoped visibility, consent-based reveal/revoke and malware controls |
| Verification | Existing verification surface | Safe evidence upload, review/resubmission, status and audit trail |
| Safety/reporting | Discovery member report/block and Wali safety dialogs | End-to-end triage, escalation, status tracking and live tenant isolation |
| Moderation/appeals | Moderation workspace, MFA step-up dialog, evidence-download lifecycle and required transition rationale | Browser focus/accessibility, live MFA, secure storage, enforcement and independent appeal |
| Nikah/services | Existing checklist/Mahr/appointment surface | Service discovery, booking, cancellation and provider-side lifecycle |
| Provider/counselor portal | No complete portal certified | Provider profile, availability, scoped client records, appointments and safeguarding |
| Chapters | Existing chapter surface | Tenant/chapter lifecycle, scoped membership and delegated administration |
| Events | Existing event surface | Organizer lifecycle, capacity, registration, cancellation and attendee communications |
| Billing/subscriptions | No complete billing workflow certified | Plans, checkout, receipts, renewal, failure, refund and entitlement UX |
| Notifications | Inbox component extracted in Round153 | Delivery-provider reliability, preferences, retry, real-time/polling, unread state and accessibility |
| Support/incidents | No complete support workspace certified | Case intake, ownership, escalation, member updates and audit |
| MAC | Demo-data panel extracted in Round150; deletion confirmation dialog added in candidate | Safe lifecycle controls, environment governance, Vercel sync and live tenant-safe audit |
| MAD | Analytics surface reported in earlier candidate | Live/scoped metrics, freshness, export, error states and authorization |
| Platform/tenant administration | Tenant administration surface reported | Tenant provisioning/suspension, branding, domains, region, entitlements and lifecycle |
| Audit/compliance | Legal-hold release dialog and moderation rationale correction | Searchable, tamper-evident, scoped event history and export controls |
| Localization/RTL | Full acceptance not evidenced | Translation catalogs, locale-aware formatting and RTL visual tests |
| Accessibility/responsive | In-app dialogs improve semantics; no remaining native prompt/confirm/alert reported in App.tsx | Focus trap/return, keyboard, screen-reader, contrast, reduced-motion and mobile browser acceptance |
| Security/tenant boundaries | Discovery action resolution and explicit tenant filters reported | Negative role/tenant tests across APIs, files, exports, queues, billing and analytics |

## 5. Componentisation reported in the frontend candidate lineage

- Round145: navigation registry and accessibility baseline.
- Round146: shared workspace header.
- Round147: role-aware sidebar.
- Round148: authenticated topbar.
- Round149: authentication screen.
- Round150: MAC demo-data panel.
- Round151: moderation workspace.
- Round152: member overview workspace.
- Round153: notification inbox panel.

The exact Round145–153 archive sequence and parent hashes still require independent recovery and verification. Later incremental patch ZIPs reported in issue #47 also require payload recovery and ordered replay.

## 6. Priority work order

1. Recover the exact full frontend candidate archive and every incremental ZIP/manifest; verify SHA-256, parent lineage, file paths and clean replay. Do not merge individual patches based on comment chronology.
2. Recover the latest source working tree as a real Git worktree, or create a new explicitly named candidate from a verified base and replay only verified deltas.
3. Reconcile all frontend/backend contracts, especially discovery member IDs, tenant filters, private profile fields, moderation step-up, legal hold and privacy deletion.
4. Restore trusted registry/cache access and install dependencies reproducibly. Generate lockfile only after successful package resolution.
5. Run TypeScript checks, Vite production build, lint and all offline tests on the exact integrated candidate.
6. Add browser E2E and accessibility tests for dialogs, focus management, screen readers, downloads, discovery, Wali, moderation and privacy.
7. Implement missing communication, media, provider, billing, support, localization and accessibility workflows.
8. Integrate through a reviewed application-source PR only after provenance and build gates pass; verify the exact merged tree.
9. Run disposable MongoDB/API multi-tenant security and privacy tests; then staging, monitoring, backup/restore and release gates.

## 7. GitHub integration map

| PR | Workstream | Disposition |
|---|---|---|
| #85 | Frontend recovery integration bootstrap | Draft preview shell only; not the recovered operational app |
| #87 | Tenant query guard | Draft backend security foundation; runtime integration outstanding |
| #88 | Member discovery privacy | Draft backend privacy primitives; route/bootstrap and UI integration outstanding |
| #89 | This frontend audit | Documentation only; not application source |

Do not merge #85 as a complete frontend. Do not treat #87/#88 focused contracts as complete tenant-safe discovery.

## 8. Release rule

A page is not operational merely because it renders or calls an endpoint. Each workflow needs UI, API, authorization, tenant isolation, privacy, failure handling, accessibility and browser evidence. No production deployment is authorized by this audit. **Production remains NO-GO until all required gates pass.**

## 9. Latest branch discovery

The repository currently exposes branches named `docs/round165-save-frontend-inventory`, `docs/round171-frontend-readiness-audit` and `docs/round176-frontend-import-hardening`. Their names alone do not prove that their commits contain application source. The checked Round176 branch README still states that canonical `main` is documentation/recovery-only and identifies Round153 as the latest recorded frontend candidate. Branch-level source content and PR lineage must be inspected before treating these branches as implementation.


## 10. Reconciliation of later canonical recovery records (13 December 2026)

A direct recursive Git tree inspection of canonical `main` returned 220 paths. It contains recovery/audit documentation, but **no application paths under `src/`, `frontend/`, `client/`, `apps/`, `packages/`, `server/` or `api/`**. This confirms that the candidate implementation has not been integrated into canonical `main`.

The audit also found additional recovery records that were not represented in the earlier Round153 summary:

- **Round161:** Round23-derived frontend candidate inventory and role-aware workspace improvements; 250 offline tests reported.
- **Round162:** role-filtered page transitions and shortcuts, navigation landmark and live status announcements; 8 focused shell contracts reported.
- **Round163:** abortable workspace requests and suppression of expected cancellation errors; 9 focused shell contracts reported.
- **Round170:** candidate source baseline, SHA-256 `9f15551cffe2e1561c5b86a5cdac9f1fd782d88d76bac3a69c578ae7defcfa50`.
- **Round171:** static audit of Round170 candidate: 11 source files, 15 page branches, 8 roles; 260 offline tests; no complete messaging/media experience, no MFA QR, no browser E2E, and no build/runtime acceptance.
- **Round173–174:** extracted `AuthScreen.tsx` and added semantic form/live-region accessibility contracts. Round173 archive SHA-256 `492b1e463c6a9a183987615bab77b1ef0ec25f270103aa9ab9b39615f1ef9a0d`; Round174 archive SHA-256 `093ba552a854c86b621f0d301aa883c7a347e6bcc7efae13d35fc6a646af65c5`. MFA QR rendering remains unimplemented.
- **Round175:** extracted `DemoDataPanel.tsx`; archive SHA-256 `541860fc0f20381fcec8d738c3468e110e899b71b09114bf82596261caba2089`. Live MAC lifecycle acceptance remains outstanding.
- **Round176:** fixed missing `LockKeyhole` import; archive SHA-256 `62f3ab4279af1352044ec990d8818b296b0be907c79824457df277f55a9b6bc5`; 263 offline tests reported.
- **Round177:** extracted `ModerationWorkspace.tsx`; archive SHA-256 `58813dd4dafa19a3b08fd4ce885347625c3f830bec131141d29c54cfbe5e37eb`; 265 offline tests reported.
- **Round179:** extracted `ChapterDirectory.tsx`; archive SHA-256 `6b04ebe63ac6adecafda74f68c3559dee2348a2f7c76314eb7a77e9ed20bc2b4`; 267 offline tests reported.
- **Round180:** extracted `EventsWorkspace.tsx` as an overlay on the Round179-derived candidate; archive SHA-256 `ab13542c8e5cc504adf785077b9332121b5459e68b9aea8db1243c1f3c4241fe`; 271 offline tests reported.

These rounds document a more recent and useful componentization path than the earlier Round145–153 list. However, they remain candidate-only records. Their archive payloads and exact full replay were not available in the current accessible Library search; their manifest hashes and test reports have not been independently re-hashed or replayed here. Do not assume that the Round170 baseline is the same source as Round23, or that later overlay order is complete without verifying the actual ZIP payloads.

### 10.1 Whole-frontend baseline from the Round171 inventory

The candidate inventory lists 16 functional entries (15 page identifiers plus a separate authentication screen). Existing but partial areas include authentication, overview, member profile/privacy, discovery, introductions, Wali/family, verification, safety reports, moderation, Nikah/services, chapters, events, MAC, MAD, platform administration and audit.

The inventory explicitly records the following as missing or incomplete dedicated experiences:
- secure one-to-one and Wali/chaperone group messaging;
- voice/video calling and voice notes;
- private photo gallery permissions and secure document upload;
- subscriptions, payments, invoices, refunds and reconciliation;
- complete provider marketplace and counselor portal;
- full notification centre, support tickets and incident dashboard;
- language selection, translation catalogs and RTL;
- complete low-bandwidth/offline and tenant custom-domain/branding experiences.

The same inventory identifies a monolithic `src/App.tsx`, limited shared component primitives, manual MFA secret/URI entry rather than QR rendering, and the need for route-level authorization, robust loading/error/retry states, browser accessibility and responsive testing.

### 10.2 Latest issue #47 incremental correction series

The latest issue #47 comments separately report a candidate snapshot reaching **371 offline tests passed, 0 failed, 0 skipped** after fixes for discovery privacy, tenant-scoped member actions, moderation evidence download, MFA step-up dialogs, destructive-action dialogs, Wali/discovery safety dialogs and moderator-entered transition rationale. This 371 result belongs to that later recovered candidate snapshot; it is not additive to Round180's 271 and does not prove that the Round170→180 extraction chain and the 13 December correction ZIPs form one verified source tree.

### 10.3 Immediate implementation sequence

1. Recover the exact Round170 full-source archive and all Round172–180 patch/overlay payloads, then independently replay each manifest and checksum in order.
2. Recover the issue #47 13 December incremental patch payloads; establish each patch's base hash and replay order rather than inferring order from comment timestamps.
3. Produce one clean Git worktree with a provenance manifest, complete source tree and reproducible offline test log.
4. Decompose the remaining monolithic pages into independently testable feature modules; complete authentication QR flow, member/discovery, introductions/Wali, verification/privacy, services, chapters/events, MAC/MAD/platform and audit.
5. Implement the missing communication, private media, billing, provider, support, localization/RTL and operations experiences only alongside their server/provider contracts, authorization, consent, retention and failure handling.
6. Restore dependencies from verified package metadata, install reproducibly, generate a genuine lockfile, and pass typecheck/build.
7. Run browser journeys, accessibility/viewport tests, live API/MongoDB and cross-tenant negative tests; only then submit application source for canonical integration.

**Correction to the earlier branch note:** the Round171/176 named branches are documentation-only snapshots. The canonical `main` tree contains the later Round161–181 audit and component-extraction records, but still no application source tree. Round181A is a static audit of the Round23 candidate, not an integrated Round181 frontend release.


## 11. Independent local verification of the available Round23 baseline (13 December 2026)

The only full application candidate archive currently present in the active working container is the historical Round23 extraction at `/mnt/data/ammb-recovery/round23/ammb-round21-next`. This is **not** the later Round170–180 or 371-test candidate and must not be represented as such.

Fresh commands executed against this available Round23 tree:
- `npm run test:offline`: **246 passed, 0 failed, 0 skipped**.
- `npm run build`: **blocked** at TypeScript configuration before compilation with `TS2688: Cannot find type definition file for 'vite/client'`.

This independently confirms the earlier Round23 offline baseline and reproduces its frontend build blocker. It does not validate the later candidate corrections, browser journeys, or canonical integration. No dependencies were installed and no lockfile was generated; package resolution remains unavailable in this environment.


## 12. Preview-shell source inspection (13 December 2026)

Inspected the actual `frontend/src/App.tsx` in PR #85 branch `frontend/recovery-integration-bootstrap` (not merely its PR title). It defines 17 navigation areas and a role selector, but its own UI labels the tenant, security, profile, introductions, verification, chapter activity and all module routes as preview/not connected. Non-overview routes render a generic placeholder panel; the role selector is client-side preview state, not authenticated authorization. The shell does not connect to the application API or implement the represented workflows.

Decision: retain PR #85 as a visual/navigation prototype only. Do not merge it as an operational frontend or treat its navigation count as completed modules. Its visual shell may be reused after it is connected to real authentication, tenant context, route authorization, API-backed modules, loading/error/empty states and browser-tested journeys.


## 13. Notification-centre frontend increment on recovered Round23 candidate (13 December 2026)

A new local candidate increment adds a dedicated Notifications navigation route/workspace. It reuses the existing tenant-aware API client and authenticated `/notifications/inbox/me` and `/notifications/preferences/me` endpoints; existing per-item and bulk read handlers; unread count; refresh; empty state; preference toggles; and an accessible polite live region. The inbox was previously reachable only inside the member-profile screen, making it difficult to discover and use as a first-class workspace.

Files in the increment:
- `src/App.tsx` SHA-256 `a7befe42846a39f0dd4ebf95e1c88b7009de2f37af03eff9febcb009f0f95506`
- `package.json` SHA-256 `17880b2eb8012f2d010959aae346b74a52537d8186ed33f79398ad857b149b68`
- `scripts/notification-centre-ui-contract-tests.mjs` SHA-256 `6019afaf4ab89627116f0a990470eb93d2d63786b8b07508755147b018ce041b`
- Snapshot ZIP SHA-256 `21d81f51c800eb4708da7dcf8640bb318bfa076791491ec2231f9c17bcf1090c`

Verification on the recovered local Round23 candidate:
- Focused notification-centre UI contracts: **3 passed, 0 failed**.
- Full offline suite after increment: **249 passed, 0 failed, 0 skipped**.
- Production build remains blocked before compilation by `TS2688: Cannot find type definition file for 'vite/client'`.

Evidence boundary: this increment is saved as a reproducible candidate snapshot, but is **not committed to GitHub**, not integrated into canonical `main`, and not browser/runtime verified. It does not establish email-provider delivery or production readiness.
