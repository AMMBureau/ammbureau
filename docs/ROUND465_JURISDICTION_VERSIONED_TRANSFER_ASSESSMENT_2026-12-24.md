# Round465 — jurisdiction-versioned cross-border transfer assessment registry

**Date:** 24 December 2026  
**Base:** `dd7657f633f6c324382442b684f8b07de81eabd2` (Round463 merged; Round464 Wali work is a separate open PR)  
**Source lineage:** Reconciles the implementation previously held in stale PR #452 onto current main. It preserves current-main CI and model tests rather than copying the stale branch wholesale.

## Research and regulatory design
A transfer approval must be versioned to its governing jurisdictional regime and effective rule-set, not represented by a global adequacy boolean. The UK GDPR transfer regime must be distinguished from EU GDPR Chapter V; the UK Data (Use and Access) Act 2025 transfer amendments commenced on 5 February 2026. African transfer controls also differ by jurisdiction. The registry therefore records governing regime, rule-set version, origin/destination, actual recipient, purpose, data categories, processor/subprocessor identities, legal instrument, contracts, security evidence, onward-transfer approval, risk/DPIA state, approval and expiry, consent and revocation evidence.

Primary research sources for counsel validation:
- UK Data (Use and Access) Act 2025 Schedule 7: https://www.legislation.gov.uk/ukpga/2025/18/schedule/7
- UK commencement: https://www.legislation.gov.uk/uksi/2026/82/regulation/2/made
- ICO international transfer overview: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/a-brief-guide-to-international-transfers/
- Uganda Data Protection and Privacy Act 2019: https://ulii.org/en/akn/ug/act/2019/9/eng@2023-12-31
- Uganda Data Protection and Privacy Regulations 2021: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf
- Kenya ODPC cross-border transfer guidance: https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-on-Cross-Border-Data-Transfers.pdf
- Nigeria Data Protection Act 2023: https://ndpc.gov.ng/
- Ghana Data Protection Act 2012 (Act 843): https://dpc.gov.gh/regulation/instruments/act-843/
- South Africa POPIA: https://inforegulator.org.za/popia/

These are engineering planning inputs, not legal determinations. Counsel must confirm applicable law, roles, routes and instruments against actual data flows and the effective date of each transfer.

## Implementation
- Add tenant-isolated Mongoose `CrossBorderTransferAssessment` with lifecycle state, unique tenant-scoped key and lookup indexes.
- Require jurisdiction regime and rule-set version as provenance.
- Validate distinct origin/destination, evidence, approval/expiry ordering, creator/approver separation, onward transfers, security controls, high-risk DPIA and explicit-consent evidence.
- Add a strict normalized-snapshot adapter to the existing fail-closed policy; the adapter performs no database access and expects a trusted tenant-scoped snapshot from its caller.
- Extend the policy to preserve governing regime/version and distinguish regulations-based approval as an explicit instrument.
- Add adapter, policy and model source-contract tests; wire them into tenant-query-safety CI.
- Preserve the existing current-main workflow and tenant model-registration tests.

## Important boundaries
No authenticated route, service, approval UI, transactional audit/outbox, expiry worker, provider egress middleware or universal transfer interception is created here. The caller must load the record through authenticated tenant-scoped persistence and bind it to the actual recipient/destination. A policy pass does not make a transfer lawful. No production transfer is authorized by this PR alone.

## Acceptance
Exact-head tenant-query-safety, frontend build/tests and recovery governance must pass. TypeScript/Mongoose model compilation and MongoDB-backed tests remain outstanding. Production remains NO-GO.
