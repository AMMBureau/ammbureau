# Round511 — tenant and privacy ownership integrity checkpoint — 24 December 2026

**Baseline main:** `94f0fbb325968288c04983e2e1a2bd26413ca7cb`

## Verified change

PR #545 merged after all five exact-head checks passed (frontend-build, tenant-query-safety, recovery documentation invariants, Round118/Round123 recovery artifact integrity, tenant isolation/privacy contract tests).

Changes:
- The tenant-isolation plugin now marks tenantId immutable for every tenant-owned schema, including schemas that already declare the path. Query middleware continues to reject tenant ownership mutation; immutable metadata adds document-save protection.
- Tenant.createdByPlatformAccountId is immutable.
- DataRightsRequest.accountId is immutable.
- ErasurePlan.requestId, accountId and previewedBy are immutable.
- Regression checks were added to scripts/tenant-model-registration-tests.mjs.

## Security boundary

These are persistence-level identity controls. They do not prove route authorization, actor/tenant derivation, direct MongoDB driver restrictions, live multi-tenant negative tests, complete privacy workflows, or actual export/erasure execution. The global Tenant registry remains intentionally outside tenantIsolationPlugin.

## Global research inventory

The 18 research domains remain:
1. Market sizing, member segments and marriage-bureau economics.
2. Competitor benchmarking, safety features and pricing.
3. Country-specific privacy, transfer, consumer and operational regulation.
4. Adult eligibility, consent, safeguarding and non-coercion.
5. Identity proofing, authentication, MFA, passkeys and recovery.
6. Sensitive profile data, visibility, photo privacy and minimisation.
7. Discovery, matching fairness, explainability, abuse resistance and blocks.
8. Introductions and Wali/family delegation, scopes, expiry and revocation.
9. Verification, moderation, appeals, evidence access and safety escalation.
10. Messaging, media, notifications, reporting, encryption and retention.
11. Subscription fairness, payments, refunds, disputes and entitlements.
12. Multi-tenant chapters, country operations, staff and service-provider access.
13. Data rights, export, correction, erasure, retention, legal holds and backups.
14. AI agent permissions, human oversight, prompt injection and observability.
15. Tenant-isolated RAG, provenance, access filtering and deletion propagation.
16. MAC deployment registry, vault, adapters, secret rotation, synchronization and rollback.
17. MAD administration, demo-data ownership and lifecycle.
18. Accessibility, localization, observability, incident response, backup/restore and disaster recovery.

Geographic coverage includes East, West, North and Southern Africa, UK, EU/EEA, US, Canada, Gulf states and wider diaspora markets. Jurisdictional rules must be verified by country, instrument, effective date, recipient chain and data category.

## Current implementation boundaries

Integrated foundations include the React/Vite frontend workspace, 249-entry country/territory catalogue, lifecycle contracts, API client foundation, selected account/member/tenant/relationship/privacy/transfer/audit/moderation models and tenant query/write policy foundations.

Still partial or not production-operational: complete authenticated server/API, root-level reproducible build, historical frontend reconciliation, live profile/discovery/matching and Wali journeys, verification/moderation operations, messaging/media/notification delivery, chapters/services, payments, privacy export/erasure and backup propagation, transactional audit/outbox, MAC vault/provisioning, MAD demo-data lifecycle, agent/RAG/Telegram, browser E2E, accessibility, localization and disaster recovery.

## Priority open issues

- #91 frontend recovery and operationalisation.
- #1 main branch protection and source integration governance.
- #6 reproducible install/build.
- #47 97 requirement traceability.
- #160 historical source archive recovery.
- #30 Round72–76 replay.
- #54 Round20/Iteration16 reconciliation.
- #32 audit/outbox.
- #453 transfer registry and universal egress enforcement.
- #420 independent privacy review.
- #110 MAC, #3/#4 demo-data lifecycle, #90 agent and #103 Telegram.

## Release decision

Production remains **NO-GO**. All 97 requirements remain **UNVERIFIED — NOT ACCEPTED** until row-level evidence and acceptance are complete. PR #545 does not change this release decision.
