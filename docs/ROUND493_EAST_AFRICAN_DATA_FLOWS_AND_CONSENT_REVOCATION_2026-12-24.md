# Round493 — East African regional data-flow research and consent revocation ordering — 24 December 2026

**Repository baseline:** `cad89050c48854aa245508ebbbd4611e2750a630` (PR #524 merge commit)  
**Scope:** ecosystem research and source-level remediation evidence. This report is not legal advice, legal clearance, or production acceptance.

## Executive findings

### East African regional cross-border data-flow developments

The East African Community (EAC) reported on 23 November 2026 that Partner State experts had advanced development of a proposed regional Bill on Cross-Border Data Flows and Data Protection. The Moshi meeting considered intra-Community and third-country safeguards, minimum regional requirements, supervisory cooperation and transitional measures. The EAC report said the Secretariat would continue clause-by-clause drafting and consolidation, with a target date of 15 February 2027. This is a proposed legislative process, not an enacted regional law or an automatic transfer permission.

Source: [EAC — Advances Regional Framework for Trusted Cross-Border Data Flows and Data Protection (23 November 2026)](https://www.eac.int/eadrip-news-updates/eardip-press-releases/3625-eac-advances-regional-framework-for-trusted-cross-border-data-flows-and-data-protection)

IGAD reported on 16 December 2026 that data protection authorities from its seven Member States had discussed a proposed regional mechanism for secure cross-border transfers, including possible standard contractual clauses and a pilot. Participants discussed compatibility with national laws, priority data corridors, institutional roles and a possible implementation timeline. This remains a regional cooperation initiative under development, not a substitute for each country's current transfer rules.

Source: [IGAD — Regional Workshop to Advance a Common Framework for Cross-Border Data Transfers (16 December 2026)](https://igad.int/igad-concludes-regional-workshop-to-advance-a-common-framework-for-cross-border-data-transfers/)

### Consequences for AMMB

1. Keep country-specific transfer decisions authoritative until a regional instrument is enacted, applicable and implemented by the relevant states.
2. Model regional instruments as versioned, conditional legal sources with status (proposal, adopted, in force, implemented), jurisdictional scope, effective date and evidence.
3. Do not treat EAC or IGAD participation, a draft Bill, or a proposed SCC pilot as adequacy or lawful-transfer authorization.
4. Maintain distinct country routes and onward-recipient evidence for Uganda, Kenya, Nigeria, Ghana, South Africa, the UK, EU/EEA, and North America.
5. Inventory all outbound processing paths: hosting, database, backups, email, analytics, support, verification, media storage, payments, AI inference and observability.
6. Reassess authorization when the recipient, purpose, data categories, destination, processor chain, rule-set version or consent state changes.
7. Require legal review of final regional instruments and country-specific applicability before enabling a transfer route.

## PR #524 — consent revocation timestamp ordering

PR [#524](https://github.com/AMMBureau/ammbureau/pull/524) merged successfully as `cad89050c48854aa245508ebbbd4611e2750a630`.

The transfer-consent lifecycle policy now rejects a revoked-consent record when its revocation timestamp predates the original consent capture timestamp. A timestamp equal to capture time is allowed to accommodate systems with the same recorded precision. Regression tests cover both cases. The exact PR-head frontend build/test workflow and recovery-governance workflow both completed successfully before merge.

**Scope boundary:** this is a persistence-policy invariant. It does not implement authenticated consent capture/revocation, durable audit events, a complete transfer registry or universal egress enforcement.

## Whole ecosystem implementation boundary

AMMB's global research and delivery programme remains organised across 18 domains: market and competitor research; Uganda operations; African and diaspora expansion; marriage governance; identity/security; privacy; discovery/matching; introductions/Wali; verification/safeguarding; communications; payments; multi-tenancy/chapters; autonomous agent governance; tenant-partitioned RAG; MAC/MAD; and assurance/operations.

The repository contains a React/Vite frontend preview, a 249-entry country/territory catalogue, selected Mongoose models and policy controls, tenant query/model safeguards, consent/data-rights/legal-hold/erasure/audit/outbox lifecycle invariants, cross-border assessment and onward-transfer evidence, and CI governance tests.

The full product frontend, authenticated application server, complete API/worker graph, reproducible root application build, live MongoDB acceptance, transactional audit/outbox, authenticated privacy workflows, erasure executor, universal transfer egress enforcement, payments, messaging, MAC/MAD, and shared AI/Telegram integration remain unaccepted or outstanding. A model-level policy test is not runtime acceptance.

## Release gate

- All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**.
- Production remains **NO-GO**.
- No secret values belong in this report or repository.
- Regional research is not legal advice and does not authorize data transfers.
