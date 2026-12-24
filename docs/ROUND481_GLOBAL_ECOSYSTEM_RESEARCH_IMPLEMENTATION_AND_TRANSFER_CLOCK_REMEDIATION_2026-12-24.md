# Round481 — global ecosystem checkpoint and cross-border transfer clock remediation

**Date:** 24 December 2026  
**Repository:** AMMBureau/ammbureau  
**Main at audit:** `159a2d0aa76a1d22c1f01e02e909e48200e7922c`

## Executive summary

Round481 completed a narrow backend security correction in the cross-border transfer authorization policy and merged it after all three exact-PR-head workflows passed.

- PR #498: [fail closed on malformed cross-border transfer clock](https://github.com/AMMBureau/ammbureau/pull/498)
- PR head: `b012b37af4e8068424085f43c1f78b2120618e5e`
- Merge commit: `159a2d0aa76a1d22c1f01e02e909e48200e7922c`
- Exact-head frontend build/tests: passed (run 51586428542).
- Exact-head tenant query safety: passed (run 51586428499).
- Exact-head recovery/security governance: passed (run 51586428497).
- Post-merge main workflows were still in progress at the time of this report: frontend build/tests run 51586611589 and recovery governance run 51586611489. Do not mark post-merge CI complete until checked.

## Change made

The policy previously used nullish coalescing for the optional evaluation clock. This treated an explicitly supplied `null` or `undefined` as if the caller had omitted the clock, silently substituting wall-clock time. The policy now inspects the own property descriptor: an omitted optional field uses server wall-clock time, while an explicitly supplied null, undefined, empty, malformed or non-string value fails validation.

Regression tests cover those explicit malformed values and preserve the omitted-clock path.

The recovery/security workflow now also runs:
- `server/crossBorderTransferPolicy.test.mjs`
- `server/crossBorderTransferAssessmentAdapter.test.mjs`
- `server/dataRightsReviewPolicy.test.mjs`

## Scope and limits

This is pure policy-helper validation and CI coverage. It does **not** implement:
- a persistent cross-border assessment registry;
- authenticated transfer routes or trusted database retrieval;
- universal outbound-egress interception;
- transactional audit or expiry/revocation workers;
- legal approval of any jurisdiction or transfer instrument.

Issue #453 remains open for the full registry and egress enforcement. Data-rights review remains a policy primitive until wired into authenticated canonical workflows (#420).

## Whole ecosystem research map

The canonical AMMB research scope remains 18 connected domains:

1. Global Muslim marriage market, member segments and bureau economics.
2. Competitor landscape and feature/service benchmarking.
3. Uganda bureau operations, safeguarding and privacy.
4. African country expansion and localization.
5. UK, EU/EEA and North American diaspora requirements.
6. Marriage governance, adult-only access, consent and Wali boundaries.
7. Identity, authentication, MFA, passkeys and staff access.
8. Profiles, privacy, retention, export and erasure.
9. Discovery, matching, fairness and eligibility.
10. Introductions and Wali/family invitation lifecycle.
11. Verification, evidence custody, moderation and appeals.
12. Messaging, media, notifications and communication safety.
13. Payments, subscriptions, refunds and entitlements.
14. Multi-tenant SaaS, chapters, staff roles and administration.
15. Autonomous agent governance, permissions, approval and human handoff.
16. Tenant-partitioned RAG, provenance, authorization and deletion.
17. MAC/MAD, deployment control, vault, provider adapters and demo-data lifecycle.
18. Accessibility, localization, security, observability, incident response, backup and recovery.

Regulatory and assurance references remain research baselines, not legal opinions or launch approvals: Uganda PDPA 2019/Regulations 2021; Kenya DPA and ODPC guidance; Nigeria NDPA/NDPC; Ghana Act 843; South Africa POPIA; UK GDPR/DUAA; EU GDPR/AI Act; NIST SP 800-63-4; OWASP ASVS 5.0; WCAG 2.2.

## Implementation inventory

### Implemented foundations / evidence present
- React 19/Vite 6 frontend preview workspace and its isolated build/test pipeline.
- Responsive navigation, theme and accessibility-oriented interactions.
- 249 ISO country/territory entries; Discover preference behavior is browser-local, not a live authenticated discovery service.
- Selected Mongoose account/member/tenant and related domain models.
- Tenant context/scope/query-safety primitives and associated contract tests.
- Member privacy projection and account-abuse risk triage policy.
- Cross-border transfer authorization policy and normalized assessment adapter.
- Independent data-rights reviewer identity policy.
- Wali consent scope/expiry foundations.
- Contract and CI coverage across selected profile, discovery, introduction, blocking, messaging/media, notifications, billing, chapters/events, data rights, agent safety, deployment planning and recovery areas.

### Partial or preview-only
- Authentication and account lifecycle.
- Dashboard, member profile, discovery and matching.
- Introductions and Wali/family workflows.
- Verification, safety reports and moderation workspace.
- Chapters, events, services and notifications.
- MAC, MAD, audit, AI agent and RAG foundations.

### Not verified as operational
- Complete authenticated server bootstrap, route/service graph and production build.
- Live registration/login/session revocation, email verification, MFA/passkey and route authorization.
- Persistent member profile, consent and live discovery APIs.
- Full introduction/Wali orchestration and expiry/revocation workers.
- Vendor verification, evidence custody, moderation and independent appeals.
- Private messaging/media service with scanning, encryption and delivery guarantees.
- Live payments, reconciliation and server-enforced entitlements.
- Transactional audit/outbox, live adversarial MongoDB tenant tests and privacy export/erasure execution.
- Cross-border assessment registry and universal egress enforcement.
- Durable agent, tenant RAG and Telegram runtime.
- MAC write-only vault, Vercel/Namecheap/Bluehost adapters, environment sync and release/rollback.
- Full historical source reconciliation, staging acceptance and disaster-recovery rehearsal.

## Parallel delivery backlog

Continue independent workstreams without treating parallel planning as background execution:
- Historical archive recovery and provenance (#160), Round20/Round23/Iteration16 reconciliation (#54), Round72–76 replay (#30).
- Reproducible installation/build (#6) and 97-requirement source/evidence mapping (#47).
- Authentication, tenant/staff authorization and full frontend operationalization (#91).
- Profiles, discovery, introductions, Wali/family, verification, moderation and communications.
- Audit integrity and transactional outbox (#32).
- Data-rights independent review and execution (#420).
- Cross-border registry/egress enforcement (#453).
- Agent/RAG (#90), Telegram (#103), MAC (#110), MAD demo-data controls (#3/#4).
- Accessibility, E2E, monitoring, backup/restore and release acceptance.

## Repository governance and release gates

Main branch protection was disabled at the last live repository settings check. The connected integration could not configure it. Repository administrators must enable appropriate branch protection/rulesets, required status checks and review restrictions.

Historical recovery PRs #37, #43, #59, #60 and #149 remain draft/held evidence candidates. Do not merge until exact source provenance, completeness and compatibility gates pass.

All 97 original requirements remain **UNVERIFIED — NOT ACCEPTED**. Production remains **NO-GO** until reproducible build, authenticated runtime, tenant isolation, privacy, security, provider, staging and recovery acceptance evidence is complete.

## Evidence links

- [PR #498](https://github.com/AMMBureau/ammbureau/pull/498)
- [Exact-head frontend build/tests](https://github.com/AMMBureau/ammbureau/actions/runs/51586428542)
- [Exact-head tenant query safety](https://github.com/AMMBureau/ammbureau/actions/runs/51586428499)
- [Exact-head recovery/security governance](https://github.com/AMMBureau/ammbureau/actions/runs/51586428497)
- [Post-merge frontend build/tests](https://github.com/AMMBureau/ammbureau/actions/runs/51586611589)
- [Post-merge recovery governance](https://github.com/AMMBureau/ammbureau/actions/runs/51586611489)
