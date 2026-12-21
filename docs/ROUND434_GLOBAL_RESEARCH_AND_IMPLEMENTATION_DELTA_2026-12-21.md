# Round434 — Whole-Ecosystem Global Research and Implementation Delta
Date: 2026-12-21
Canonical repository: https://github.com/AMMBureau/ammbureau

## Purpose and evidence rule
This is a dated research and engineering-status delta to Round418, Round423 and Round426. It does not replace the 97-requirement register or 26-workstream plan. Vendor product descriptions are treated as vendor claims, not independent evidence of outcomes. Contract tests are not evidence of authenticated runtime or production readiness.

## Global ecosystem scope
The AMMB ecosystem is tracked across these 18 research domains and 26 delivery workstreams:
1. Global Muslim marriage market, competitors and positioning.
2. Member onboarding, identity proofing, authentication, recovery and account security.
3. Profiles, privacy, consent, notifications and member data rights.
4. Discovery, filters, saved searches, matching and recommendation governance.
5. Introductions, proposals, acceptance, meetings and marriage progression.
6. Wali/family invitations, delegated access, consent and revocation.
7. Verification, trust, safety, reporting, blocking, moderation, appeals and evidence.
8. Private messaging, attachments, voice/video states, abuse controls and retention.
9. Autonomous assistant: policy, memory consent, tools, approvals, budgets, audit, human handoff and operational monitoring.
10. MAC/MAD tenant administration, settings, permissions, analytics and demo-data lifecycle.
11. Provider-independent deployment control plane, secret vault, provider adapters, environment synchronization and release orchestration.
12. Audit integrity, transactional outbox, durable jobs, retries and event processing.
13. Regional chapters, matchmakers, counselors, events, Nikah/Mahr and service providers.
14. Multi-tenant authorization, chapter boundaries and isolation.
15. Privacy governance: purpose limitation, consent, export, rectification, erasure and legal holds.
16. Accessibility, localization, internationalization and RTL.
17. APIs, data models, integrations, observability and operational support.
18. CI/CD, reproducible dependency installation, backups, disaster recovery and release acceptance.

The 26-workstream delivery map decomposes these domains into independently testable product, platform, governance and operations modules; it includes public/member surfaces, onboarding, identity, profile, discovery, matching, introductions, Wali/family, verification, safety, moderation, communications, community, tenant administration, MAC, MAD, agent, Telegram, audit, privacy, payments, localization, accessibility, APIs/integrations, infrastructure and release operations.

## Competitive and product research refresh
### Current product references
- Muzz Google Play listing (updated 16 Dec 2026): https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp — vendor listing describes selfie and optional ID verification, privacy controls, Wali/chaperone participation, filters, and voice/video features.
- Muzz values/help page: https://muzz.com/us/en/help/getting-started/how-is-muzz-halal/ — describes optional photo blurring, selfie verification, chaperone transcript sharing and reporting.
- Pure Matrimony Google Play listing (updated 9 Dec 2026): https://play.google.com/store/apps/details?id=com.purematrimony.purematrimonyapp — vendor listing emphasizes marriage intent, values compatibility, Wali/family support, moderated communication and privacy.
- Pure Matrimony Wali permissions help: https://purematrimony.zendesk.com/hc/en-gb/articles/38282956044177-Can-I-limit-what-my-Wali-has-access-to — documents member-controlled Wali visibility/access.
- Broader benchmark set remains Muzz, Salams, Pure Matrimony, SingleMuslim, Muslima, Mawada, InshAllah, Marriage Match East Africa, SadiqahConnect, Uganda Muslim Marriage Bureau, Noble Marriage Uganda, Barakameet, MyNikahGuide, LoveHabibi, NikahNamah and Nikah.com.

### Product implications for AMMB
- Treat marriage intention and clear progression as primary product outcomes rather than swipe/engagement volume.
- Make Wali participation configurable, purpose-limited, revocable and visible to the member; do not imply blanket access to messages, photos or profile fields.
- Separate identity proofing from claims of character, marital status, suitability or safety. A verification badge must not promise more than the evidence proves.
- Keep photos/media private by default with explicit, revocable sharing and anti-abuse controls.
- Use transparent recommendation criteria, member controls, appeal paths and human review for consequential safety/moderation decisions.
- Design for East African operational realities (assisted onboarding and manual review options) without weakening security or privacy requirements.

## Uganda and cross-border privacy research
- Uganda government PDPO registration guidance: https://doingbusiness.finance.go.ug/licensing/pdpo-data-protection-registration — describes registration and annual renewal obligations for data collectors, processors and controllers, including entities outside Uganda processing Ugandan citizens' data. Confirm current requirements, fees, scope and exemptions directly with PDPO before operational reliance.
- Uganda Data Protection and Privacy Regulations, 2021: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf — regulation 30 addresses processing/storage outside Uganda, requiring adequate protection measures or data-subject consent, and constrains onward transfers.
- 2025 legal analysis of the PDPO's Google decision: https://www.cliffedekkerhofmeyr.com/en/news/publications/2025/Sectors/Technology-Communications/technology-and-communications-alert-13-august-to-register-or-not-to-register-the-ugandan-personal-data-protection-offices-decision-on-the-registration-of-data-controllers — reports the PDPO's 18 July 2025 finding on registration and cross-border safeguards. This is secondary legal commentary; obtain the underlying decision and qualified Ugandan legal advice before treating interpretations as definitive.
- Additional authorities to map by member/tenant jurisdiction: Kenya ODPC https://odpc.go.ke/ ; Nigeria NDPC https://ndpc.gov.ng/ ; Ghana DPC https://dataprotection.org.gh/ ; South Africa Information Regulator https://inforegulator.org.za/ ; UK ICO https://ico.org.uk/.

Engineering actions: establish AMMB controller/processor roles; appoint accountable privacy ownership; maintain processing inventory and retention schedule; record each hosting/subprocessor location, transfer purpose, lawful basis, safeguards and consent where applicable; define data-subject request operations; and do not represent registration or compliance as complete without documentary evidence and legal review.

## Technical and assurance references
- OWASP ASVS 5.0.0 (stable release 30 May 2025): https://asvs.owasp.org/ — map security requirements to testable controls and release evidence.
- OWASP AISVS: https://github.com/OWASP/AISVS — use for AI-system security threat and control coverage.
- NIST SP 800-63-4 (published July 2025): https://csrc.nist.gov/pubs/sp/800/63/4/final — identity proofing, authentication and federation reference.
- WCAG 2.2: https://www.w3.org/TR/WCAG22/ — target accessible member and admin workflows.
- Secure development also requires threat modelling, tenant isolation tests, authorization negative tests, dependency provenance, secrets management, incident response, backup restore drills and evidence-backed release gates.

## Verified implementation delta on canonical main
Canonical main at final review: `513e2204216b2b35dd044984e440139f0dc10c1`.

Recently merged:
- PR #431 — notification preference lifecycle rejects non-primitive/coercible timestamps and accessor-backed preference/command/actor/context records; all three PR checks passed before merge. Merge commit: `d12ed04b764e8db3055d426b412c3d7c590fead6`.
- PR #432 — saved-search lifecycle validates timestamps and plain records for command, actor, context, criteria, age-range and persisted record; all three PR checks passed before merge. Merge commit: `80cae8cdda7a818a9ee85377a7133c3a81f548cd`.

- PR #433 — account security lifecycle rejects coercible timestamps, accessor-backed records and sparse/accessor-backed recovery-code arrays; frontend build/tests, navigation tests and recovery governance all passed on the exact PR head before merge. Merge commit: `513e2204216b2b35dd044984e440139f0dc10c1`.

These are frontend/domain lifecycle contracts only. They do not implement authenticated backend persistence, atomic quota/audit transactions, server-side discovery authorization or durable delivery/worker services.

## Current implementation truth
- Frontend preview workspace exists with React/Vite/TypeScript package, lockfile, navigation shell, country/territory dataset, accessibility behaviors and dedicated CI.
- Selected lifecycle/domain contracts exist for account security, agent execution/policy, saved searches, notification preferences, discovery, chapters/events, API client, moderation/privacy and related flows.
- Selected server-side tenant/privacy/model/security foundations exist.
- Candidate Round20, Iteration16 and later recovery lineage is documented and has offline candidate evidence.

Still incomplete / not verified:
- Complete recovered frontend reconciliation and integration; Round20/Iteration16 divergence remains a controlled provenance/API/security merge task.
- Full root application dependency graph and reproducible full-stack installation/build.
- Complete backend bootstrap, authenticated routes/services, persistence, durable workers and integration with frontend workflows.
- Live authenticated member, Wali, verification, moderation, chapter, MAC/MAD and autonomous-agent journeys.
- Messaging/media, complete MAC/MAD tenant operations, provider adapters and release orchestration.
- Browser E2E, disposable MongoDB/API acceptance, backup/restore, accessibility/localization and production security gates.
- PDPO registration and cross-border transfer compliance evidence must be confirmed operationally; this document does not claim legal compliance.

## Parallel remediation priorities
P0 — source lineage and integration:
- #91 complete frontend recovery/reconciliation/integration.
- #54 Round20/Iteration16 concurrency and security reconciliation.
- #160 historical payload recovery and #30 Round72–76 patch replay.

P1 — reproducible application and runtime:
- #6 complete root dependency graph, install, typecheck, server/client builds, integration tests and CI.
- #32 transactional audit/outbox, durable jobs and worker lifecycle.
- #420 backend privacy-review enforcement.

P1 — operational control plane:
- #110 MAC deployment control plane and provider adapters.
- #90 autonomous agent operationalisation.
- #3/#4 demo-data lifecycle; #103 Telegram integration.
- #47 requirements traceability and #1 branch protection.

Continue low-risk standalone contract hardening in parallel, but do not disguise it as full backend implementation. Do not blind-overlay recovery archives or fabricate package manifests/lockfiles. Do not put credentials, private member data or production secrets in Git.

## Release decision
**PRODUCTION NO-GO.** Release approval requires verified source integration, clean reproducible full-stack build, authenticated runtime, tenant/chapter authorization, privacy and safety enforcement, agent tool governance, durable audit/jobs, browser acceptance, accessibility, security testing, backup/restore and provider-backed deployment verification.
