# Round435 — Uganda Privacy, Wali Governance and Trust/Safety Research Update
Date: 2026-12-21
Canonical repository: https://github.com/AMMBureau/ammbureau

## Purpose
This is a focused evidence update to Round418, Round423, Round426 and Round434. It adds primary Uganda PDPO materials and 2026 competitor product documentation relevant to AMMB's Wali, identity, privacy and safety architecture. Vendor statements are labelled as vendor claims. This is not legal advice or a compliance certification.

## 1. Uganda privacy and cross-border processing
### Primary sources
- Uganda Data Protection and Privacy Regulations, 2021, Regulation 30: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf
  - Regulation 30(1) states that a data collector, processor or controller shall not process or store personal data outside Uganda unless it demonstrates to the Office that the destination country has adequate measures at least equivalent to the Act, or that the data subject consented.
  - Regulation 30(2) restricts onward transfer or processing in a third country without express consent.
  - Regulation 30(3)-(4) describes the form of consent and Gazette designation of adequate countries.
- PDPO decision: *Ssekamwa Frank & 3 Others v Google LLC*, decision dated 18 July 2024: https://pdpo.go.ug/media/2025/07/Ssekamwa-Frank-3-Ors-vs-Google-LLC-PDPO-Decision-18th-July-2024.pdf
  - The decision discusses the Act's extra-territorial scope for persons outside Uganda processing personal data relating to Ugandan citizens. The decision itself is the primary authority; AMMB should have Ugandan counsel confirm how it applies to the intended controller/processor model and each processing flow.
- Government registration guidance (page reviewed 15 June 2026): https://doingbusiness.finance.go.ug/licensing/pdpo-data-protection-registration
  - States that data collectors, processors and controllers are expected to register and renew annually; describes the PDPO registration process, documentation and fees. Confirm current requirements directly with PDPO before filing.
- PDPO portal: https://pdpo.go.ug/register

### Operational design requirements for AMMB
1. Determine and document AMMB legal entity, controller/processor roles, joint-controller relationships and any tenant-level allocation of responsibilities.
2. Maintain a processing inventory for profile data, sensitive/religious data, identity evidence, photos/media, messages, matching signals, safety reports, Wali relationships, agent interactions, payments and audit evidence.
3. Maintain an infrastructure/subprocessor register showing data categories, hosting region, backup region, support access location, subprocessors, purpose, retention, transfer basis and safeguards.
4. Treat Regulation 30 as an explicit architecture gate for each out-of-Uganda processing/storage path. Record the relevant adequacy evidence or valid data-subject consent; record and control onward transfers.
5. Establish member-facing privacy notices and granular consent records, withdrawal workflows, export/rectification/erasure request paths and legal-hold controls.
6. Appoint accountable privacy ownership and verify registration/renewal status with PDPO; store evidence outside source code and publish no private member data.
7. Keep data minimisation, purpose limitation, retention and access audit policies enforceable at the server boundary, not only in the UI.

## 2. Wali/family access and member control — 2026 product evidence
- Pure Matrimony Help Centre, 6 April 2026: https://purematrimony.zendesk.com/hc/en-gb/articles/38282930103313-What-can-my-Wali-see-on-my-profile
  - Vendor documentation says a Wali's profile access depends on member permission; photos remain private unless mutually exchanged; members control conversation access.
- Pure Matrimony Help Centre, 6 April 2026: https://purematrimony.zendesk.com/hc/en-gb/articles/38282956044177-Can-I-limit-what-my-Wali-has-access-to
  - Vendor documentation describes limiting and removing Wali permissions.
- Pure Matrimony Help Centre, 15 October 2026: https://purematrimony.zendesk.com/hc/en-gb/articles/38646080601233-Does-my-Wali-have-to-verify-their-account-to-access-chat
  - Vendor documentation says a Wali completes OTP verification on first login and can access Wali Chat only when the member grants permission.
- Pure Matrimony Help Centre, 4 April 2026: https://purematrimony.zendesk.com/hc/en-gb/articles/38645631509009-What-permissions-does-my-Wali-have-on-my-profile-and-chat
  - Vendor documentation distinguishes limited permitted chat access from account/profile settings and actions the Wali cannot perform.
- Muzz official values/help page: https://muzz.com/us/en/help/getting-started/how-is-muzz-halal/
  - Vendor documentation describes photo blur controls, selfie verification, chaperone transcript sharing and reporting.
- Muzz Safety Center article, 7 August 2026: https://muzz.com/us/en/blog/muzz/keeping-users-safe/
  - Vendor claims describe mandatory selfie checks, manual profile review, blocking/reporting, appeals and photo privacy. Treat metrics and performance claims as unverified vendor statements.

### AMMB architecture decisions
- Wali is a distinct authenticated principal linked to a member by a specific invitation; relationship labels alone do not grant access.
- Require Wali account verification before any privileged Wali view/chat; authentication does not itself grant authorization.
- Store granular requested scopes and separately granted scopes. The member may revoke at any time; revocation must invalidate active access/session/cache grants and queued notifications where relevant.
- Wali permissions must be tenant-bound, member-bound, expiry-aware, purpose-limited and audited. No default access to private photos, all messages, credentials, account settings, subscription or member impersonation.
- Record exactly what a Wali can see/do and show it to the member before invitation acceptance.
- A Wali may not silently act as the member or change member data. Any co-authored message/action must identify the acting principal.
- Keep invitation consent distinct from proof of legal guardianship, identity, relationship or religious/legal authority. Those require separate evidence and review policies.
- Make access denial the default for unknown scopes, missing consent, stale invitation, cross-tenant actors, blocked relationship or safety hold.

## 3. Identity, trust and safety
- Muzz selfie verification documentation: https://muzz.com/us/en/help/getting-started/what-is-selfie-verification/
  - Vendor documentation says selfie/profile-photo comparison may be automatically or manually reviewed and that the selfie is used for verification/security rather than shown to other members.
- Muzz safety article: https://muzz.com/us/en/blog/muzz/keeping-users-safe/
  - Vendor claims include blocking, reporting, manual review and appeals.
- Product lesson: distinguish proofing assurance (what was checked, when and by whom) from character, marital status, suitability, safety or trust claims. Verification UI must disclose its scope and limits.
- Preserve moderation evidence with access controls, immutable audit, retention/legal-hold policy and appeal rights. Apply human review to consequential actions; automate triage, not unaccountable final judgments.

## 4. Standards and engineering controls
- OWASP ASVS 5.0: https://asvs.owasp.org/
- OWASP AISVS: https://github.com/OWASP/AISVS
- NIST SP 800-63-4: https://csrc.nist.gov/pubs/sp/800/63/4/final
- WCAG 2.2: https://www.w3.org/TR/WCAG22/

Map controls to testable acceptance evidence: authorization matrix, tenant-bound negative tests, step-up authentication for sensitive actions, rate limiting, secure session revocation, data export/erasure tests, accessible interaction testing, dependency provenance, backup restoration and incident response exercises.

## 5. Implementation status and next actions
### Recently merged contract-level hardening
- PR #431: notification preference lifecycle input validation.
- PR #432: saved-search lifecycle input validation.
- PR #433: account-security lifecycle validation.
- PR #434: Round434 global ecosystem research and implementation delta.
- PR #435: member-consent ledger input validation.

These changes are contract/domain-layer safeguards. They are not proof of authenticated backend persistence, verified identity provider integration, atomic consent updates, PDPO registration, lawful basis, or live deployment.

### Current Wali contract work
PR #436 hardens Wali invitation lifecycle validation: plain-record checks, tenant matching, primitive timestamps, dense scope arrays, explicit scope allowlist, and fail-closed consent queries. It remains subject to exact-head CI and review. It does not verify identity or guardianship and is not a backend route implementation.

### Required platform follow-through
- Integrate the recovered frontend/backend source before building route implementations on invented APIs.
- Enforce Wali permissions in authenticated backend routes and services, with server-derived actor/tenant/member identity.
- Make consent writes atomic with durable audit/outbox records; revocation must propagate to caches, sessions, websocket subscriptions and pending jobs.
- Add integration tests for concurrent grant/revoke, expiry, cross-tenant attempts, member deletion, Wali account compromise, role changes and legal holds.
- Build privacy operational evidence: PDPO registration status, processing inventory, transfer register, notices/consent versions, retention schedule, DPO contact, incident register and request-handling SLA.

## Release decision
**PRODUCTION NO-GO.** This research does not change release status. AMMB still requires full source reconciliation, reproducible full-stack build, authenticated route/service integration, durable data and audit services, privacy and Wali enforcement, live agent lifecycle, E2E tests, accessibility, security testing, backup/restore and provider-backed release verification.
