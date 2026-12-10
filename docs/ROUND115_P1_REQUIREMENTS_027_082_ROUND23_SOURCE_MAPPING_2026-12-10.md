# Round115 — P1 Requirements 027–082 Candidate Source Mapping (Round23)

**Date:** 10 December 2026  
**Candidate:** Round23 archive SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`  
**Scope:** first row-level mapping for the 56 P1 requirements in the original 97-row backlog.  
**Disposition:** candidate-only. No Round23 application source is integrated into canonical `main`.

## Evidence rules

Paths and tests below refer only to the exact isolated Round23 archive. A route/model or UI component is evidence of candidate source presence, not full acceptance. “No source identified” means no implementation was found in the inspected Round23 tree, not proof that no future/external implementation exists. Every requirement remains **UNVERIFIED — NOT ACCEPTED** until its complete acceptance criteria, live tenant/security tests, build and runtime gates pass.

## P1 requirement-to-source crosswalk

| Requirement | Candidate source evidence | Candidate test evidence | Assessment and remaining gap |
|---|---|---|---|
| AMMB-027 Member onboarding | Member.ts; server/index.ts:228,264,286; src/App.tsx | api-client-contract-tests.mjs | Partial: profile creation/edit exists; no complete onboarding progress/consent/country-policy wizard. |
| AMMB-028 Profile CRUD | Member.ts; server/index.ts:264,286; src/App.tsx | api-client-contract-tests.mjs | Candidate CRUD exists; edit history and live validation remain. |
| AMMB-029 Profile visibility | Member.ts; server/index.ts:287; ConsentRecord.ts | privacy-consent-contract-tests.mjs | Partial: members/private and selected discovery visibility; full field-level policy authorization/preview remains. |
| AMMB-030 Profile cards/tabs | src/App.tsx; Member.ts | No dedicated card/tab test | Prototype: UI exists; full data-backed, privacy-filtered tabs not established. |
| AMMB-031 Preferences | Member.ts; server/index.ts:287 | discovery-pagination-boundary-tests.mjs | Partial: basic preferences; private access and purpose-limited filtering remain. |
| AMMB-032 Discovery filters | server/index.ts:287; Member.ts | discovery-pagination-boundary-tests.mjs | Partial: age/country/region/gender and pagination; language/goals/education/values filters remain. |
| AMMB-033 Compatibility | No compatibility engine found | No compatibility tests | Planned: explainable, user-controlled compatibility and sensitive-inference policy absent. |
| AMMB-034 Interest/likes | No Interest/Like model or route found | No interest tests | Planned: idempotent/reciprocal interest, anti-spam, notifications and block exclusion absent. |
| AMMB-035 Introduction lifecycle | Introduction.ts; server/index.ts:295-304 | No dedicated lifecycle integration test | Partial: request/decision/Wali gate/meetingAt/close; mutual meeting confirmation and supervised scheduler remain. |
| AMMB-036 Saved searches | SavedSearch.ts; server/index.ts:289-291 | discovery-pagination-boundary-tests.mjs | Foundation: tenant/account-scoped saved-filter CRUD; alerts/preferences/expiry absent. |
| AMMB-037 Block | Block.ts; server/index.ts:292-294 | block-list-atomic-limit-tests.mjs | Foundation: block/unblock; discovery/inbox exclusion, prior-introduction closure, Wali revocation and policy tests remain. |
| AMMB-038 Match privacy | Member.ts; server/index.ts:287; routeRateLimiter.mjs | discovery-pagination-boundary-tests.mjs; route-rate-limiter-tests.mjs | Partial: visibility and selected rate limits; anti-scraping/no-index/full consent controls remain. |
| AMMB-039 Wali invitation | WaliRelationship.ts; server/index.ts:306 | No dedicated Wali integration test | Foundation: invitation/relationship fields; expiry and identity/relationship verification remain. |
| AMMB-040 Wali acceptance | WaliRelationship.ts; server/index.ts:317 | No dedicated acceptance integration test | Candidate source: acceptance route exists; identity/relationship verification and runtime tests remain. |
| AMMB-041 Wali revocation | WaliRelationship.ts; server/index.ts:318 | No dedicated revocation integration test | Candidate source: revocation route exists; linked access invalidation/notifications need proof. |
| AMMB-042 Multiple guardians | WaliRelationship.ts supports multiple records; no policy | No multiple-guardian tests | Planned: guardian roles, consent/approval and access policy absent. |
| AMMB-043 Wali visibility/access policy | No explicit Wali access-list/visibility policy found | No policy tests | Planned: transparent access, user consent and revocation policy absent. |
| AMMB-044 Wali review | Introduction.ts; server/index.ts:319 | No dedicated Wali-review integration test | Partial: review decision and recipient acceptance gate; edge-case/policy tests remain. |
| AMMB-045 Community matchmaker | Account.ts matchmaker role; authorization.ts; server/index.ts | authorization-contract-tests.mjs | Partial role only: assignment, scoped cases, confidentiality, notes and audit workflow absent. |
| AMMB-046 Family introduction scheduling | Introduction.ts meetingAt only | No family scheduling tests | Planned: availability/timezone/consent/reminders/cancellation absent. |
| AMMB-047 Chaperoned messaging | No Chat/Conversation/Message model or route | No messaging tests | Planned: no messaging implementation. |
| AMMB-048 Family/mediator meeting | Appointment.ts is counselor/member scheduling, not family mediation | No mediator meeting tests | Planned: secure family meeting scheduling/notes/retention absent. |
| AMMB-049 Revert/no-Wali support | No alternative mediator/no-Wali workflow | No no-Wali tests | Planned: safe accessible alternative pathway absent. |
| AMMB-050 Manual identity/community verification | VerificationCase.ts; server/index.ts:339-343 | No dedicated verification workflow test | Partial: request/review states; complete workflow, expiry, appeals and evidence controls remain. |
| AMMB-051 ID/selfie vendor | No ID/selfie provider adapter | No vendor tests | Planned: provider privacy/processing/deletion/badge semantics absent. |
| AMMB-052 Community references | VerificationCase type community_reference; server/index.ts:339-343 | No dedicated community-reference privacy test | Partial: request category exists; consent/contact privacy/anti-coercion/review remain. |
| AMMB-053 Verification badge | VerificationCase status model and review route | No badge expiry/appeal tests | Partial: status exists; exact badge semantics, expiry and appeal remain. |
| AMMB-054 Report | Report.ts; server/index.ts:341,344-345 | moderation-report-case-creation-tests.mjs; contract tests | Candidate source: report intake/review exists; live scoped review remains unverified. |
| AMMB-055 Block/report action from profile/chat | Block/Report models and routes; App.tsx | block-list-atomic-limit-tests.mjs; moderation-report-case-creation-tests.mjs | Partial: endpoints exist; chat absent and in-context safety/anti-retaliation remains. |
| AMMB-056 Moderation case management | ModerationCase.ts; server/index.ts:347-353,360-362; moderation helpers | moderation-workflow-contract-tests.mjs; report/appeal tests | Candidate lifecycle exists; live runtime, staff separation and tenant-negative tests remain. |
| AMMB-057 Abuse/scam prevention | routeRateLimiter.mjs; report/block routes | route-rate-limiter-tests.mjs; block-list-atomic-limit-tests.mjs | Partial: selected throttles and block/report; fraud signals/anti-scraping/education absent. |
| AMMB-058 Incident response | No complete incident-response workflow/runbook found in Round23 | No incident-response tests | Planned: incident roles/escalation/evidence/notifications/runbook absent. |
| AMMB-059 Staff access governance | authorization.ts; security.mjs; server/index.ts | authorization-contract-tests.mjs; mfa-crypto-tests.mjs; route-authorization-audit-tests.mjs | Partial: roles/permissions/TOTP foundations; staff access review and full MFA coverage remain. |
| AMMB-060 Chat | No Chat/Conversation/Message model or route | No chat tests | Planned: secure tenant-scoped conversations/retention/reporting/block absent. |
| AMMB-061 Wali/chaperone participant | No chaperone participant/consent model or messaging route | No chaperone tests | Planned: participant invite/consent/permission/revoke/audit absent. |
| AMMB-062 Message notifications | NotificationOutbox.ts; NotificationPreference.ts; notificationService.ts; server/index.ts:243-248 | notification-dispatcher-contract-tests.mjs; notification-preferences-contract-tests.mjs | Partial: workflow notifications exist; chat-specific events and privacy-safe message previews absent. |
| AMMB-063 Voice/video calls | No voice/video provider adapter | No call tests | Planned: provider adapter, privacy, consent and safety controls absent. |
| AMMB-064 Voice notes/profile media | No member media model/storage workflow | No member media tests | Planned: upload/consent/lifecycle/access absent. |
| AMMB-065 Photo blur/hidden gallery | Member visibility/consent fields; ConsentRecord.ts; App.tsx | privacy-consent-contract-tests.mjs | UI concept/metadata only: private storage, per-person grants, expiry/revoke and signed URLs absent. |
| AMMB-066 Screenshot protection | No screenshot-protection implementation | No screenshot tests | Planned/research: no absolute protection promise; watermark/notice policy required. |
| AMMB-067 Secure file/document upload | evidenceStorage.mjs; ModerationEvidence.ts | evidence-storage-tests.mjs; moderation evidence compensation tests | Partial: moderation evidence storage exists; member document upload and live malware scanner absent. |
| AMMB-068 Media deletion/retention | retentionLifecycle.mjs and erasure helpers; no member-media object registry | erasure-lifecycle-safety-tests.mjs; disposable-erasure-executor-tests.mjs | Planned for member media: object-version/replica deletion, signed URL expiry and media receipts absent. |
| AMMB-069 Chapter directory/create | Chapter.ts; server/index.ts:321,364 | account-role-chapter-commit-tests.mjs | Candidate source: chapter list/create exists; runtime tenant/chapter acceptance remains. |
| AMMB-070 Chapter admins | Account.ts; authorization.ts; Chapter.ts; server/index.ts:364-365 | account-role-chapter-commit-tests.mjs; authorization-contract-tests.mjs | Partial: chapter_admin and scope helpers; all-route/cross-chapter live negative tests remain. |
| AMMB-071 Country localization | Tenant/Member/Chapter/Event country metadata; /api/config | No country-policy localization tests | Planned: country policy, council data, consent and data-transfer policy absent. |
| AMMB-072 Languages/translations | Tenant.languages; Member.language; Chapter.languages metadata | No translation tests | Planned: translation keys/fallback/QA/RTL absent. |
| AMMB-073 Currency/time zone | Tenant currency/timezone and Event date metadata | No formatting/conversion tests | Metadata only: conversion, service pricing and timezone-safe scheduling absent. |
| AMMB-074 Low-bandwidth mobile | App.tsx; src/styles.css | No low-bandwidth acceptance tests | Planned: responsive UI is not proof of reduced payload/offline/poor-network behavior. |
| AMMB-075 Nikah checklist | NikahChecklist.ts; server/index.ts:324-325; App.tsx | Round114 patch; 246 offline tests; 71 syntax checks | Candidate source exists; original schema identifier defect fixed in separate Round23 patch; configurable templates/versioning/legal disclaimer remain. |
| AMMB-076 Mahr preparation | MahrAgreement.ts; server/index.ts:330-332 | No dedicated Mahr lifecycle integration test | Candidate source exists; consent/history/sharing-permission acceptance remains. |
| AMMB-077 Service catalog | No service catalog/provider offering model | No service catalog tests | Planned: tenant offerings/availability/localized details absent. |
| AMMB-078 Counseling | Account counselor role; server/index.ts:326 | No provider credential tests | Partial: counselor discovery exists; provider credentials/confidential records/notes separation remain. |
| AMMB-079 Appointment | Appointment.ts; server/index.ts:327-329 | No dedicated appointment lifecycle integration test | Partial: request/status exists; availability/timezone/reminders/cancellation/confidentiality remain. |
| AMMB-080 Events/seminars | Event.ts; server/index.ts:322,333,365 | No dedicated event lifecycle integration test | Partial: create/list/register; waitlist/attendance/capacity-safe transaction/reminders remain. |
| AMMB-081 Community workshops | Event.ts only; no workshop program/template | No workshop tests | Planned: workshop templates/registration/participation privacy absent. |
| AMMB-082 Mosque/community partners | Tenant type includes partner; no partner directory model | No partner directory tests | Planned: partner directory/approval/contracts/scoped service data absent. |

## Candidate source-file hash manifest

SHA-256 values below are for exact extracted Round23 archive files. Shared P0 files are recorded in [Round113](./ROUND113_P0_REQUIREMENTS_001_026_ROUND23_SOURCE_MAPPING_2026-12-10.md).

| Candidate path | Bytes | SHA-256 |
|---|---:|---|
| `server/models/Member.ts` | 1842 | `bf4b3a639fe7c2a20adaf122c75f296a5fa4366c841c40e6a68f019a51eb560d` |
| `server/models/Introduction.ts` | 892 | `024ce6ae4bacbf7477fffc5e93dec26111ff9dbc42f510c09a8c574c3b592292` |
| `server/models/SavedSearch.ts` | 826 | `d886cccdf3fc901f595163c22949b9ae2cdcb3dea4da3c4a9e7ac9cd4f28f499` |
| `server/models/Block.ts` | 539 | `42acd9c931279f1b887a5f8f4a44fd983399307f3163e29d49527161c10aaa0e` |
| `server/models/WaliRelationship.ts` | 677 | `decb07b40bdbc7274b6f6cb1ac1f27608bfe96a2f92752e7b8aa892111c80458` |
| `server/models/VerificationCase.ts` | 719 | `c872f4e5efb359d3c6411c2f952d7e407393cdbb8cd22eff423de4493da080bf` |
| `server/models/Report.ts` | 810 | `3b5f906273a06eb56132ed5ca2ee0af3fde9c15507036216776b9f4073b802bd` |
| `server/models/ModerationCase.ts` | 2678 | `b3c0fc45a956966e8eca70f22b77fb11ab797272bf78941572a8eec046059ea3` |
| `server/models/ModerationEvidence.ts` | 1156 | `9926d06b30181e3449ad7ee889bb15160680e0a00c0aafabddceaa4e1dfad6e8` |
| `server/models/ModerationAppeal.ts` | 823 | `1c73d83b2e5d5d074755119d95a2ab82ab8d285c80319da3d12a3184a49e05e4` |
| `server/models/NotificationOutbox.ts` | 1609 | `fbe5179cacf0e25827027be15fd889f54c3121e980f59588cad879e89a1cf867` |
| `server/models/NotificationPreference.ts` | 858 | `8f866a8986415a8dfd54e9a2a3f27b9f63c7617c28e07f7d3985598fafb363c6` |
| `server/models/Chapter.ts` | 595 | `4961b0c1cccd5a744347f18ac75dd8f12eea33c60b32961208204c0ba9c6a55d` |
| `server/models/Event.ts` | 874 | `66531eb5c6c5c9b6cba000212b4c0a0cd75d875f9e8c43ded50e89171446753d` |
| `server/models/NikahChecklist.ts` | 656 | `61ab262aab5b946ce6348d70a56fe6b8a511957f8e5e1d317404acd07bff9d58` |
| `server/models/MahrAgreement.ts` | 569 | `c400bca4c5941a9b6dd23b0b9761d597405d9d297bfedf6cf7782658076f5b63` |
| `server/models/Appointment.ts` | 669 | `a636009e366224bd9b6aa02631e42f3e68cb78c75961c8f34e9f3e8e0edf0cfd` |
| `server/models/ConsentRecord.ts` | 955 | `a4761dd16e362d77d72e26ef81d147cff0b25c2bc6de02a276092f91530cba09` |
| `server/evidenceStorage.mjs` | 5577 | `3c6cc1404928500640bc742874c47f004116ec6897242a695928b70122d33352` |
| `server/notificationService.ts` | 5789 | `5742c7ba2ea4a6eb074d1204ee72f95b42387dfeafe8be2ff97324c4a173c32d` |
| `server/notificationLease.mjs` | 522 | `6d4cecbe0092040301c20f7285c54236db83d23836d2117c8fd2feff2c2f2fff` |
| `server/moderationAppealClaim.mjs` | 544 | `461e96fc47f98be85984b25e7729d8980bf676a415a4885b3e36bb29786b13ec` |
| `server/moderationAppealDecision.mjs` | 957 | `a21bc692879cbda4df5fee4dfb5ed7a9a888bd1b7dc290dea99e657d40417f37` |
| `server/moderationAppealSubmission.mjs` | 3264 | `edeeacc9bd2b126ac5ee275d7191d6b8012113cc5bad2cc3d59a449b9d728b56` |
| `server/moderationEnforcementCompensation.mjs` | 1240 | `e00607eccfbf31e207583d574fc92db4bd82efc057c486b868542762ec7737d0` |
| `server/moderationEvidenceUploadCompensation.mjs` | 2094 | `24217c3e5d2b313cf88215aae31f8fb31bd493417482726548c5f25cc1f639a9` |
| `server/moderationReportCaseCreation.mjs` | 1964 | `a7f47fde8a0e15c9d3d724840a2df870c08595344285f349060d487fe669abe0` |
| `server/moderationSuspensionExpiry.mjs` | 3480 | `fdfed1db44d05af516b352bc10021422d210ee9f36096f744fa1d1234698869a` |
| `scripts/api-client-contract-tests.mjs` | 1826 | `8305f5c175d254bb44a3f0a64ff7f102717c777f2184dc02f42d098e371d6163` |
| `scripts/discovery-pagination-boundary-tests.mjs` | 1323 | `33098a1b7331dde0894955bda40f87de1211dad89b278cf45c0e675de30b2c1f` |
| `scripts/block-list-atomic-limit-tests.mjs` | 3836 | `a1d8d0f7c484473c63c6beb8693580f36586c5b3e22aa9ec0f0bc1ec0f832baf` |
| `scripts/moderation-workflow-contract-tests.mjs` | 5970 | `ed6d5756c4d8f1b0b5c2db26368a6d8a47c524e029ce6d8f4cf78b5feaf71374` |
| `scripts/evidence-storage-tests.mjs` | 4575 | `1e97c7252b877674e5fd5d3ba1dc8e87ddc0eaf07c2f36dead226a6818ffac75` |
| `scripts/moderation-report-case-creation-tests.mjs` | 2909 | `5b0a626e4f7068a88b7b603be107e2906ead7bce494697b1c5fe370e65b5743f` |
| `scripts/moderation-appeal-submission-tests.mjs` | 4488 | `6de9b79f4c6221e633c11f52eac3e6a4aa6fb9b12e31da0629d62e703374da02` |
| `scripts/moderation-appeal-claim-tests.mjs` | 2348 | `b7a404e16383112406ea096fa99c5944df03c5cd8718081abfced454eae5a673` |
| `scripts/moderation-appeal-decision-tests.mjs` | 2807 | `ffd298db3cf3bcfa16f0dfe787d9bff3783d690a57f6a712dedce0fac57be056` |
| `scripts/moderation-suspension-expiry-tests.mjs` | 4420 | `14c17ed5df25fe0b11639791b390981e215f8fb95923de7e50b9963b6ce227cd` |
| `scripts/moderation-enforcement-compensation-tests.mjs` | 2167 | `d7e0b3e566b5f1e09f58f4a92d93aacac2d2b5156c0b440fdca7bca2c9f472f8` |
| `scripts/moderation-evidence-upload-compensation-tests.mjs` | 2798 | `9783976826c5b48d358ceafb8b71b1ab40642718663c82b5a0ae631de6a49b89` |
| `scripts/notification-dispatcher-contract-tests.mjs` | 3494 | `e5382c8f2eb2e56fcf4e68c963a10aca44ca9dc1e278ac41fe0ace7771903faf` |
| `scripts/notification-preferences-contract-tests.mjs` | 2472 | `6a7cb3200ac24e173bb7e95bbb5657d4bdefe22b91225b6eae95893193b14e64` |
| `scripts/privacy-consent-contract-tests.mjs` | 2737 | `5af2270d7982a82dbaaeeaf1ce58dcd8bb4744de41fe2c0d5e653ca563457a1d` |

## P1 gap summary

- **No implementation source found:** compatibility/likes; chaperoned chat; family mediator scheduling; no-Wali alternative; ID/selfie vendor; voice/video; member voice notes/media; screenshot protection; service catalog; workshop workflow; partner directory.
- **Metadata/UI only:** profile tabs, hidden gallery concept, country/language/currency/timezone and low-bandwidth claims.
- **Partial candidate workflows:** onboarding, profile visibility/preferences/discovery, introductions, Wali, verification, report/block, moderation, notifications, chapters, events, Nikah/Mahr, counseling and appointments.
- Moderation evidence storage applies to moderator evidence, not general member document/media storage. A running ClamAV scanner and live evidence lifecycle remain unverified.
- Chat is absent; message notifications therefore cannot be marked complete merely because the generic notification outbox exists.
- The Nikah checklist model correction is a separate patch; this report's source hashes refer to the original Round23 archive, not the corrected working copy.

## Verification boundary

- Round23 offline suite: 246 passed, 0 failed, 0 skipped.
- Corrected isolated Round23 candidate after Round114 patch: 246 passed, 0 failed, 0 skipped; 71 syntax checks pass; zero undefined-symbol diagnostics.
- Runtime preflight remains 0/15; build remains blocked by TS2688 missing `vite/client` types and npm registry ECONNREFUSED.
- No live MongoDB/API, browser E2E, media scanner, messaging provider or production deployment was tested.
- All 56 P1 rows remain UNVERIFIED — NOT ACCEPTED. Production remains **NO-GO**.
