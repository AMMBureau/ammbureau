# AMMB Parallel Engineering Programme

**Snapshot date:** 2026-12-27  
**Canonical repository:** `AMMBureau/ammbureau`  
**Programme parent:** GitHub issue [#91](https://github.com/AMMBureau/ammbureau/issues/91)  
**Release posture:** Production NO-GO

## Purpose

This programme coordinates the remaining planned, partial and active AMMB capabilities as independent, dependency-aware engineering workstreams. It is not a single-module project. Workstreams should progress concurrently when their dependencies permit, preserve existing implementation and recovery evidence, and report exact implementation and acceptance status.

This document is a coordination snapshot, not evidence that any listed capability is operational. The issue tracker, source commits, CI runs and runtime acceptance artifacts remain authoritative for their respective facts.

## Programme-wide engineering rules

1. Preserve `main` and use isolated branches and pull requests for source changes. Do not bypass repository protection or required independent review.
2. Do not overwrite or overlay unverified recovered source. Require provenance, exact hashes, parent lineage and sequential replay where recovery is involved.
3. Derive tenant context from authenticated principals. Enforce object-level authorization and least privilege server-side; never trust a client-supplied tenant identifier.
4. Keep secret values out of source, docs, logs and browser state. Record secret names and handling procedures only; MAC-controlled vault provisioning is the intended control plane.
5. Treat privacy, consent, audit, data-rights, cross-border transfer, webhook authenticity and replay protection as cross-cutting requirements.
6. Distinguish specification, design, prototype, offline test, CI, authenticated runtime and production acceptance. Never promote one category into another.
7. Merge only after exact-head checks pass, review requirements are satisfied and the change is compatible with current `main`.
8. Keep production NO-GO until the complete application is reproducibly built, security gates pass, staging acceptance is evidenced, and backup/restore/rollback and operational monitoring are tested.

## Active workstreams and canonical trackers

| Workstream | Tracker(s) | Current verified boundary / next gate |
|---|---|---|
| Complete frontend and authenticated product ecosystem | [#91](https://github.com/AMMBureau/ammbureau/issues/91) | Recovery/reconciliation and full authenticated runtime remain open. Preview or recovered candidates are not proof of an integrated production frontend. |
| Reproducible dependency install and root build | [#6](https://github.com/AMMBureau/ammbureau/issues/6) | Root install/build remains a blocker; fix dependency and type-resolution gaps, then prove clean reproducible build. |
| Requirements traceability | [#47](https://github.com/AMMBureau/ammbureau/issues/47) | Map all 97 requirements to canonical source paths, hashes, tests and acceptance evidence. |
| Historical source archive recovery | [#160](https://github.com/AMMBureau/ammbureau/issues/160), [#30](https://github.com/AMMBureau/ammbureau/issues/30), [#54](https://github.com/AMMBureau/ammbureau/issues/54) | Recover exact payloads and verify lineage; do not infer missing archives from reports. |
| Security-sensitive audit integrity | [#32](https://github.com/AMMBureau/ammbureau/issues/32), recovery PRs [#37](https://github.com/AMMBureau/ammbureau/pull/37), [#43](https://github.com/AMMBureau/ammbureau/pull/43), [#59](https://github.com/AMMBureau/ammbureau/pull/59), [#60](https://github.com/AMMBureau/ammbureau/pull/60) | Candidate designs/evidence are not global transactional enforcement. Resolve lineage and integrate all privileged mutation call sites with failure-closed durable audit. |
| Independent privacy review and data rights | [#420](https://github.com/AMMBureau/ammbureau/issues/420) | Enforce independent review in canonical backend workflows; prove export/erasure and authorization at runtime. |
| Cross-border transfers and egress | [#453](https://github.com/AMMBureau/ammbureau/issues/453), [PR #727](https://github.com/AMMBureau/ammbureau/pull/727) | PR #727's narrow control-byte validation has exact-head CI evidence; it does not implement a live registry or universal egress enforcement. |
| Autonomous AI chat agent | [#90](https://github.com/AMMBureau/ammbureau/issues/90) | Lifecycle helper foundations do not establish an authenticated, governed production agent. Complete tool authorization, budgets, memory/RAG, handoff, observability and safety tests. |
| MAC deployment control plane and vault | [#110](https://github.com/AMMBureau/ammbureau/issues/110) | Provider-neutral design is not a working vault or release orchestrator. Implement write-only secret lifecycle, provider adapters, environment sync and gated release execution. |
| Telegram adapter for shared agent | [#103](https://github.com/AMMBureau/ammbureau/issues/103) | Blocked on MAC vault provisioning and secure webhook lifecycle; no tokens in repository. |
| Demo data lifecycle | [#3](https://github.com/AMMBureau/ammbureau/issues/3), [#4](https://github.com/AMMBureau/ammbureau/issues/4) | Complete enable/disable/hide and comprehensive cleanup with fail-closed audit across all generated records. |
| AMMB Connect / WordPress | [#646](https://github.com/AMMBureau/ammbureau/issues/646), [#654](https://github.com/AMMBureau/ammbureau/issues/654) | PR #660's disposable real-WordPress and Plugin Check CI passed. Multisite, lifecycle, accessibility/localization, packaging and authenticated API integration remain open. |
| Developer Platform | [#728](https://github.com/AMMBureau/ammbureau/issues/728) | First-class implementation tracker exists. Build authenticated app lifecycle, scoped credentials, sandbox, API catalogue/SDKs, signed webhooks, governance and monitoring. |
| WooCommerce integration | [#729](https://github.com/AMMBureau/ammbureau/issues/729) | First-class implementation tracker exists. Build installable extension, secure store connection, scoped API integration, idempotent events, privacy and compatibility. |
| Marketing and growth | [#661](https://github.com/AMMBureau/ammbureau/issues/661) | Research and governance of ChatGPT Ads as a potential channel; maintain development-stage messaging and do not imply matchmaking is operational. |

## Additional product domains to keep in the ecosystem backlog

The following domains must remain visible in the programme and be mapped to dedicated canonical issues and implementation owners where no sufficiently specific tracker exists:

- Member onboarding, registration, identity verification, profile lifecycle and account recovery.
- Matching and discovery, introductions, Wali/family workflows and member communications.
- Safety reports, moderation, appeals, trust operations and case management.
- Chapters, local communities, events, services and marketplace.
- Billing, subscriptions, entitlements, payment reconciliation and refunds.
- MAC/MAD administration, tenant lifecycle, operational configuration and demo-data controls.
- Notifications, messaging and media handling.
- Analytics, reporting, operational dashboards and audit exports.
- Accessibility, localization, internationalization and global country/region datasets.
- Deployment adapters, monitoring, backups, disaster recovery and rollback.

Do not mark these domains implemented solely because a tracker or design exists. For any missing dedicated tracker, first search the repository to avoid duplicate issues, then create and cross-link one with acceptance criteria and dependencies.

## Dependency-aware execution lanes

### Lane A — Source recovery and build foundation
Prioritize #160, #30, #54, #47, #6 and #91. Establish trustworthy source provenance and a reproducible root install/build before promoting recovered application code.

### Lane B — Identity, authorization and security controls
Advance authentication/MFA, tenant isolation, #32, #420 and #453. These are prerequisites for exposing privileged APIs, third-party apps, integrations and agent tools.

### Lane C — Platform operations
Advance #110 and #3/#4. MAC vault and release orchestration must be implemented before provisioning production integration secrets or automating deployments.

### Lane D — AI agent and channels
Advance #90 and #103 against the canonical identity, policy, audit and MAC dependencies. Channel adapters must use the shared governed agent, not independent authorization logic.

### Lane E — Developer ecosystem and commerce
Advance #728, #729 and #646 in parallel where possible. Developer Platform app identity/API contracts are prerequisites for secure third-party and WooCommerce integrations. WordPress shell CI is a reusable baseline, not proof of these products.

### Lane F — Member product and operations
Advance the remaining member, matching, family, verification, moderation, safety, community, billing, communications and analytics modules. Each must connect to authenticated backend services and pass tenant/privacy/security acceptance.

### Lane G — Acquisition and growth
Advance #661 and other marketing assets while the service is in development. All public copy must accurately disclose what is and is not live.

## Required reporting format

Every engineering checkpoint must report:

- Workstream and issue/PR.
- Exact branch and commit SHA.
- Source paths changed.
- CI workflow/run IDs and exact-head status.
- Tests performed and their scope.
- Runtime environment and whether authentication/real services were involved.
- Security/privacy/tenant implications.
- Remaining blockers and dependencies.
- Whether the change is draft, awaiting review, merged, deployed or operational.

## Current release decision

**Production remains NO-GO.** Passing focused CI, helper tests, documentation checks or a disposable WordPress runtime does not satisfy full ecosystem production acceptance.