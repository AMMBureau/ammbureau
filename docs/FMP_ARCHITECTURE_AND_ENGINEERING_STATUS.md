# AMMB Funding & Monetisation Platform (FMP) — Architecture and Engineering Record

**Status date:** 2026-12-28  
**Canonical repository:** https://github.com/AMMBureau/ammbureau  
**Audience:** AMMB product, engineering, governance, finance, compliance and operations teams  
**Classification:** Internal engineering and governance documentation

## 1. Purpose

The Funding & Monetisation Platform (FMP) is a first-class AMMB ecosystem capability for managing partner relationships, support packages, agreements, funding records, revenue attribution, accounting controls, ROI calculations, payouts, compliance, reporting and governance.

FMP is distinct from:
- **MAC (Management & Automation Centre):** provider credentials, deployment configuration, secret management and environment synchronisation.
- **MAD (Management & Automation Demo):** synthetic/demo data and its lifecycle. Demo records must never be represented as real funding, revenue, ROI or settlement.

FMP must not be described as fully operational until the authenticated application, persistent data, financial controls, user workflows and runtime acceptance gates have been verified.

## 2. Module catalogue

| Module | Responsibility | Current verified state |
|---|---|---|
| FMP-CRM | Partner pipeline, qualification, due diligence and relationship history | Domain policy foundation merged; no complete authenticated CRM workflow verified |
| FMP-PACKAGES | Support and sponsorship package catalogue | Catalogue definitions merged; public listing and enquiry flags enabled; actual contribution acceptance disabled |
| FMP-AGREEMENTS | Versioned agreements, obligations, signatures and lifecycle | Domain policy foundation merged; no complete contract workflow verified |
| FMP-FUNDING | Grants, donations, sponsorships, in-kind and other funding records | Classification/evidence policy and immutable tenant-scoped intake recording foundation merged; evidence verification, reconciliation and live funding acceptance remain unimplemented/unaccepted |
| FMP-REVENUE | Revenue sources, attribution, fees, refunds and eligible net receipts | Attribution policy foundation merged; no complete live revenue workflow verified |
| FMP-LEDGER | Double-entry accounting, journals, period close and reconciliation | Earlier policy work exists; complete accounting ledger and reconciliation not verified |
| FMP-ROI | Contract-specific return calculations and statements | Synthetic-only calculators plus tenant-scoped append-only snapshot recording foundation merged; no live ROI entitlement, payable balance, statement workflow or posting |
| FMP-PAYOUTS | Beneficiary verification, payment instructions and settlement | Disabled; no live payout adapter or transfer |
| FMP-COMPLIANCE | Jurisdiction, financial promotion, AML/KYC and contractual controls | Policy controls exist; complete jurisdictional and operational compliance not verified |
| FMP-REPORTING | Partner statements, financial reports and audit exports | Not operationally activated |
| FMP-GOVERNANCE | Approvals, disputes, holds, dual control and decision records | Domain policy foundation merged; complete governance workflow not verified |

## 3. Merged engineering foundations

### 3.1 Package catalogue activation

PR #925 was merged to `main` as commit `439ec9d9ecbfa76f704f2995f96d673c796cab9e`.

It introduced:
- Six support-package definitions: Community Supporter, Founding Patron, Programme Sponsor, Strategic Ecosystem Partner, Institutional / Foundation Grant, and In-kind / Technology Partner.
- Six internal-only instrument families: Equity Investment, Revenue Participation, Profit-sharing Partnership, Mudaraba / Musharaka Participatory Finance, Loan / Debt Financing, and Recoverable Grant.
- Explicit global controls that keep contribution acceptance, investment solicitation, investor onboarding, ROI entitlement posting, wallet registration and automated payouts disabled.
- A required legal/compliance gate.

The six support packages are catalogue definitions, not proof that AMMB can currently accept contributions. The six investment instrument families are internal design classifications and are not public offers.

### 3.2 Connected domain policy foundations

PR #926 was merged to `main` as commit `3dd21e0c372b4ce99814a4014718844bbb24dd81`.

It introduced:
- `server/fmpConnectedDomainPolicy.mjs`
- `server/fmpConnectedDomainPolicy.test.mjs`
- FMP policy workflow coverage for the new tests.

The validators cover partner qualification and due-diligence gates, agreement approval evidence, funding evidence, revenue net-receipt calculations, governance decisions, dual approval for hold release, and tenant-safe partner/agreement/funding linkage.

The exact-head FMP policy, recovery governance, and frontend build/test workflows completed successfully before merge. This confirms the tested changes passed those workflows; it does not establish full FMP runtime readiness.


### 3.3 Tenant-scoped synthetic ROI snapshot persistence

On 30 December 2026, the canonical main branch added:

- `server/roiShadowSnapshotRecordingService.mjs` — calculates using the existing `fmp-shadow-v1` synthetic-only engine, hashes the exact scenario and result, looks up prior identical snapshots, versions changed inputs, and inserts the immutable `RoiShadowSnapshot` document.
- `server/roiShadowSnapshotRecordingService.test.mjs` — covers persistence, same-input idempotent replay, changed-input versioning, audit-failure rollback, malformed actor/input rejection and hostile top-level records.
- `.github/workflows/fmp-policy-tests.yml` — now runs the recording-service tests as part of FMP policy CI and watches both source/test paths.

The snapshot insert and append-only audit event execute through `commitTenantMutation` in the same tenant transaction. The model's unique tenant/scenario/formula/version index remains the concurrent-writer guard. Identical scenario input replays the existing snapshot; changed input creates the next append-only version. The service requires authenticated caller-supplied tenant scope and actor identity.

**Exact-head CI on `1b8456d381d3cd8bf08405f3547b08428c27d21d`:**
- FMP policy tests: passed, 84/84 tests — [run 52642499695](https://github.com/AMMBureau/ammbureau/actions/runs/52642499695).
- Frontend build and contract tests: passed — [run 52642499858](https://github.com/AMMBureau/ammbureau/actions/runs/52642499858).
- Recovery governance: passed all three jobs — [run 52642499517](https://github.com/AMMBureau/ammbureau/actions/runs/52642499517).

These are CI and source-contract results, not a live MongoDB replica-set transaction/concurrency test, authenticated route integration, partner statement, legal entitlement, accounting approval or payout. The feature is an internal synthetic snapshot foundation only; no real funds or payment execution are enabled.

## 4. Financial and automation principles

1. Keep contributions, grants, sponsorships, investment capital, capital repayment, profit and revenue share as distinct classifications.
2. Store monetary values in integer minor units with an explicit ISO currency code; do not use floating-point values for ledger amounts.
3. Treat gross receipts, refunds, fees, eligible net receipts and distributable profit as different values.
4. Calculate any return only from a versioned, approved agreement and its defined calculation basis, period, caps, reserves and exclusions.
5. Distinguish return of capital from profit or income.
6. Use reproducible, reviewable calculations and preserve correction history rather than overwriting financial history.
7. Enforce tenant boundaries at every API, repository, record and reporting layer.
8. Require evidence for recorded funding, and immutable audit records for approvals, amendments, holds and releases.
9. Use idempotency and settlement evidence for any future payment workflow.
10. AI or automation must never override a legal restriction, contractual term, compliance hold or required human approval.

### ROI definitions to be used only where contractually applicable

- Realised ROI: `(cash returned - capital contributed) / capital contributed × 100`. Report returned capital separately from profit.
- Revenue participation: eligible net receipts multiplied by the agreed contractual share, subject to caps, reserves and other contract terms.
- Profit sharing: contractually distributable profit multiplied by the agreed share.
- Annualised return: use an appropriate cash-flow method such as IRR/XIRR for irregular dated cash flows.

These are calculation concepts, not a promise, forecast or representation that any AMMB product currently generates returns.

## 5. Connected end-to-end target workflow

1. Partner enquiry and CRM intake.
2. Identity, organisation and due-diligence checks appropriate to the proposed relationship.
3. Risk assessment and authorised partner approval.
4. Package selection and agreement drafting.
5. Legal, compliance and governance review.
6. Agreement execution and version preservation.
7. Funding proposal or record with source, currency, restrictions and supporting evidence.
8. Receipt confirmation through an approved channel, if and when enabled.
9. Revenue attribution and ledger posting with reconciliation.
10. Contract-specific ROI calculation only for an approved instrument and eligible period.
11. Compliance, liquidity, beneficiary and approval checks before any future payout.
12. Settlement confirmation, statements and immutable audit history.

Each step must have tenant-scoped authorization, explicit state transitions, validation, audit events and failure/recovery handling. A record being created or marked proposed is not proof of money received.

## 6. Delivery programme and acceptance gates

### Stage A — Support and non-return relationships
Complete partner enquiry, CRM, support package selection, agreements, grant/sponsorship/in-kind records, evidence handling and reporting. No investment returns or payout promises.

### Stage B — Financial record integrity
Implement persistent double-entry ledger, journals, reconciliation, period close, correction workflows, audit exports and tenant-isolation tests.

### Stage C — Regulated or investment-like arrangements
Do not expose or activate investment solicitation, revenue participation, profit sharing, debt, recoverable grants or participatory finance until product-specific legal, regulatory, tax, financial-promotion and (where relevant) Sharia reviews are complete for each operating jurisdiction.

### Stage D — ROI and payout activation
Require approved contracts, verified beneficiaries, approved payment providers, idempotent execution, sanctions/AML controls where applicable, liquidity and reserve rules, dual control, settlement reconciliation, monitoring and rollback procedures.

### Required acceptance evidence
- Authenticated API and frontend flows with role/tenant authorization.
- Persistent storage and migration/recovery tests.
- Unit, integration, security, tenant-isolation and browser E2E tests.
- Financial arithmetic, ledger balancing, reconciliation and audit evidence.
- Accessibility and localization checks.
- Jurisdiction-specific legal/compliance sign-off.
- Staging acceptance, operational monitoring, backup/restore and rollback evidence.

No module may be promoted from policy foundation to operational status based solely on catalogue entries, documentation, or unit tests.

## 7. Current control posture

The following remain disabled until the relevant gates are satisfied:
- Acceptance of real contributions or investment funds.
- Public investment solicitation and investor onboarding.
- Wallet registration for financial returns.
- Posting live ROI entitlements.
- Automated or manual production payouts through FMP.
- Any representation that returns are guaranteed, expected or currently payable.

Do not collect or commit secrets, bank credentials, wallet private keys, identity documents or personal financial data in source code, repository issues, logs or public documentation. Secret names and handling procedures may be documented; secret values must remain in approved secret-management systems.

## 8. Next engineering priorities

1. Connect the ROI snapshot service to an authenticated tenant/role-authorized application route and run MongoDB replica-set concurrency, unique-index and audit rollback acceptance.
2. Build CRM and partner enquiry workflows connected to the package catalogue.
3. Implement agreement records, versioning, approval and signature evidence.
4. Extend ACC with durable evidence storage/integrity verification, independent reconciliation-decision persistence, provider/bank sandbox matching and exception/hold handling before any receipt or funding status can be recognised.
5. Implement ledger postings and reconciliation before any live ROI/payout work.
6. Connect revenue attribution to the ledger with auditable corrections.
7. Build reporting and governance workflows.
8. Keep investment-like instruments, live ROI and payouts disabled pending jurisdiction-specific approvals and complete acceptance.

## 9. Change record

- PR #925 — package catalogue and safety controls; merged commit `439ec9d9ecbfa76f704f2995f96d673c796cab9e`.
- PR #926 — connected domain policy foundations; merged commit `3dd21e0c372b4ce99814a4014718844bbb24dd81`.

This document is a living engineering record. Update it when implementation, test, staging or production evidence changes. Do not silently convert planned work into completed status.


## 3.4 Workflow-linkage input boundary — PR #1114 (30 December 2026)

PR #1114 merged as `0529eac5f0d9a2a06b05cb2ca6f1a2f6ee9521d8`. The partner/agreement/funding linkage validator now snapshots and strictly validates its top-level envelope before field reads, rejecting inherited properties, accessor-backed fields, extra keys and hostile Proxy traps without invoking getters. Exact-head frontend build/tests, FMP policy tests and recovery governance passed; canonical-main post-merge FMP policy, frontend build/tests and recovery governance passed (runs 52894301485, 52894301462 and 52894301440).

This is input-contract hardening only. It does not add partner CRM persistence, funding acceptance, live accounting, payable balances, partner statements or payout capability. The synthetic ROI shadow and payout-disabled boundaries in this record remain unchanged.


## 3.5 Tenant-scoped support-package definition recording — PR #1116 (30 December 2026)

PR #1116 merged as `44db34c4262c931f04c5ab01a1484b8ff05701ea`. `server/partnerSupportPackageRecordingService.mjs` records immutable tenant-scoped package versions using the strict versioned contract policy, package-manager authorization, expected-version concurrency checks and the shared tenant mutation/audit transaction. Tests cover initial creation, append-only version progression, stale-version rejection, authorization denial, audit/commit rollback, prohibited return/member-privilege flags and hostile inputs. Exact-head FMP policy, frontend, tenant/privacy and recovery checks passed.

This service is internal-only. It does not publish or advertise packages, accept or acknowledge funds, issue receipts, create entitlements, post ledger entries, create payables or initiate payouts. No authenticated route or partner portal is mounted. Canonical-main post-merge workflows must be verified separately.


## 3.6 ACC evidence policy and tenant-scoped intake persistence — PRs #1175 and #1176 (1 January 2027)

PR #1175 merged as `67291f36881c8d275290eed104be9b180f947440`, adding `server/fmpContributionIntakePolicy.mjs` and tests for immutable intake snapshots, exact-amount reconciliation decisions with independent reviewer identity, and append-only reversal proposals. It enforces tenant/partner/agreement/package-version references, explicit contribution classification, ISO currency, positive integer minor-unit amounts, canonical receipt timestamps and bounded unique evidence references.

PR #1176 merged as `6744cbc41cd6ba52bd6b42685c77d6c7e269994f`, adding:
- `server/fmpContributionIntakeRecordingService.mjs` — canonical payload hashing, tenant-scoped idempotent replay, mismatch rejection, immutable persistence and a bounded 10-second replay query through the shared tenant transaction.
- `server/models/FmpContributionRecord.ts` — strict immutable record schema, tenant isolation, unique tenant/contribution and tenant/idempotency indexes, query indexes and append-only mutation guards.
- `server/fmpContributionIntakeRecordingService.test.mjs` — persistence, replay, conflict, audit rollback and invalid-input coverage.
- Explicit MAD cleanup registry disposition: `FmpContributionRecord` is retained as financial audit evidence and is not generically deleted during demo cleanup.

Exact-head FMP policy tests passed 125/125; frontend build/contract tests, tenant/query/privacy contracts, MAD cleanup inventory, recovery invariants/artifact integrity and documentation catalogue checks passed. The catalogue scan covered 745 text files, validated 719/719 catalogue entries and 1,029 local links, and found zero unresolved links and zero secret-pattern findings.

**Strict boundary:** the persisted object is an intake claim with opaque evidence references. The service does not inspect/authenticate evidence bytes, verify a provider or bank settlement, persist an approved reconciliation decision, issue receipts, create entitlements, post ledger entries or initiate payouts. These records are not proof that money was received. Live funds acceptance remains disabled. No authenticated route or production runtime acceptance is claimed. Replica-set/index/transaction integration acceptance remains outstanding.
