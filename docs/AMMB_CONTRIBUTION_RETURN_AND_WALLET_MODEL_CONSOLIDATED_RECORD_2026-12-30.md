# AMMB Contribution, Autonomous Return and Wallet Disbursement Model
## Consolidated decision and repository record

**Record date:** 30 December 2026  
**Status:** Architecture and policy specification documented; implementation and production readiness not verified.

## 1. Purpose and decision

This record consolidates the revised five-component model for receiving contributions, calculating any contractually defined returns, and automatically disbursing eligible amounts to partner wallets. Autonomous Disbursement to Wallet (ADW) is the fifth and mandatory component of the target design. The operating principle is **no manual routine disbursement**.

This is an architecture and programme decision, not a claim that the system currently executes payments.

## 2. The five components

1. **Contribution Packages (CP):** Public catalogue of contribution/support options, with clear terms, benefits, eligibility, restrictions, and disclosures. Classification must distinguish non-return support from separately authorised financing or return-bearing arrangements.
2. **Autonomous Contribution Calculator (ACC):** Captures, validates, values, attributes, and reconciles actual contributions. It prevents duplicate recognition and retains evidence and audit history.
3. **Autonomous Return on Contribution (AROC):** Defines and governs the applicable return model, contractual entitlement class, eligibility, caps, conditions, timing, and exclusions. AROC is not a promise that every contribution earns a return.
4. **Autonomous Return on Contribution Calculator (AROCC):** Deterministically calculates amounts due under approved terms and creates payable instructions only when calculation and eligibility checks pass.
5. **Autonomous Disbursement to Wallet (ADW):** Automatically validates the payable instruction and destination wallet, checks policy/compliance/liquidity controls, submits the transfer through an approved provider, verifies settlement/finality, reconciles the ledger, and notifies the recipient.

**End-to-end flow:** CP → ACC → AROC → AROCC → ADW → settlement confirmation → ledger reconciliation → partner statement/notification.

## 3. No-manual-disbursement operating rule

For routine eligible payouts, the target process has no manual initiation, no payment-by-payment manual approval, no address copy/paste, no hand calculation, and no manual routine reconciliation. The automated workflow owns the complete lifecycle.

This does not mean bypassing law, sanctions screening, contractual restrictions, provider controls, custody safeguards, or required compliance checks. If an automated control cannot establish eligibility, the transfer is automatically held or rejected as an exception; it must not be represented as paid. Any exception workflow must not silently convert a held transfer into a manual payout.

## 4. ADW controls and lifecycle

Required controls include:
- Verified, beneficiary-owned wallet destination and change-of-address controls.
- Explicit allowlists for supported networks, assets, tokens, and payout providers.
- Deterministic, signed, immutable, idempotent payable instructions with unique payout references.
- Automated entitlement, duplicate, sanctions/compliance, fraud, liquidity, velocity, and policy checks as applicable.
- Provider adapters with authenticated requests, replay protection, bounded retries, timeouts, and safe failure handling.
- Settlement and chain-finality verification before marking a payout confirmed.
- Automated ledger reconciliation, partner notification, and auditable event history.
- Key custody through an approved HSM, MPC, or provider-managed signing arrangement. Private keys, seed phrases, and signing secrets must never be stored in source code, repository documents, application logs, or ordinary configuration.
- Monitoring, alerts, circuit breakers, provider health checks, reconciliation jobs, and incident/rollback procedures.

Suggested state model: CREATED, VALIDATING, ELIGIBLE, SUBMITTED, PENDING_SETTLEMENT, CONFIRMED, RECONCILED, NOTIFIED, with exception states HELD, RETRY_SCHEDULED, FAILED_FINAL, RETURNED, CANCELLED, and EXPIRED. State transitions must be explicit, auditable, and idempotent.

## 5. Supporting services and wider FMP scope

The five components rely on shared Finance, Monetization & Partnerships capabilities, including partner/CRM records, due diligence, agreements, contribution evidence, funding and revenue attribution, ledger/accounting, payout operations, compliance/tax controls, reporting, governance, dispute handling, audit, and MAC-managed provider/secret integration. Earlier proposed support packages and financing instruments must be reconciled against the new CP/AROC classification before publication or activation; none is automatically approved by this architecture record.

## 6. Public communication rules

Public materials may describe the intended model and design principles. They must not imply:
- contributions are guaranteed to produce financial returns;
- any return rate, yield, repayment, timing, or capital protection is guaranteed without approved, jurisdiction-specific contractual terms;
- wallet payouts are already live or operational;
- AMMB is licensed, regulated, audited, insured, or custody-authorised unless independently verified;
- a contribution is a donation, investment, loan, or other legal category without appropriate classification and review.

All public package terms, eligibility, risk statements, fees, jurisdictions, and return-bearing offers require legal/compliance approval before release.

## 7. Implementation and release gates

The following are **not verified as complete** by this documentation:
- production implementation of CP, ACC, AROC, AROCC, or ADW;
- live wallet/payment provider integration or supported network/asset list;
- custody/signing model, key-management controls, and recovery process;
- jurisdictional legal analysis, tax treatment, licensing, sanctions/compliance design, and approved contract templates;
- end-to-end automated payout, finality, reconciliation, refund/return, and exception testing;
- security review, independent audit, operational monitoring, incident response, and production acceptance.

Production launch is NO-GO until implementation passes security, legal/compliance, financial-control, provider, end-to-end, staging, and operational acceptance gates. Documentation completion is not implementation completion.

## 8. Acceptance criteria

1. A contribution is recognised only once and has traceable evidence.
2. Package classification and contractual terms are explicit and versioned.
3. Return eligibility is determined by approved terms, not informal promises.
4. AROCC calculations are reproducible and independently testable.
5. A payable instruction is immutable, uniquely identified, and idempotent.
6. Wallet ownership/destination validation passes before submission.
7. Unsupported assets, networks, or providers are rejected.
8. Compliance and policy holds block transfer automatically.
9. Routine eligible payouts require no manual initiation or payment-by-payment approval.
10. Provider submission and settlement are separately recorded.
11. A payout is not marked confirmed before finality is established.
12. Ledger reconciliation detects duplicates, missing transfers, and amount mismatches.
13. Retry and failure paths cannot cause duplicate payment.
14. Recipient statements and notifications reflect verified settlement state.
15. Audit logs contain sufficient evidence without exposing secrets or private keys.

## 9. Canonical related specifications

- [Revised Contribution and Autonomous Return Model](https://github.com/AMMBureau/ammbureau/blob/main/docs/AMMB_REVISED_CONTRIBUTION_AND_AUTONOMOUS_RETURN_MODEL_2026-12-30.md) — previously recorded commit 42a48798a629ed43f652b6343b45a75be1b47cd8.
- [Autonomous Disbursement to Wallet (ADW)](https://github.com/AMMBureau/ammbureau/blob/main/docs/AMMB_AUTONOMOUS_DISBURSEMENT_TO_WALLET_ADW_2026-12-30.md) — previously recorded commit c535cfc1ba5ae5b2433a172e0645e527276e9c7b.
- [Public Partner Overview](./AMMB_PUBLIC_CONTRIBUTION_AND_PARTNERSHIP_OVERVIEW_2026-12-30.md).

## 10. Change control

Changes to package categories, return mechanics, calculation rules, wallet custody, provider adapters, compliance gates, or payout state transitions require versioned documentation, tests, audit evidence, and approval under AMMB governance. Never overwrite historical financial or payout evidence; preserve immutable records and append corrections.


## 11. Ecosystem-wide autonomous jurisdiction awareness

Jurisdiction awareness is a **cross-ecosystem architectural requirement**, not a feature confined to contribution, return, or wallet-disbursement workflows. Every relevant AMMB module, service, tenant, integration, data flow, and automated agent must determine which jurisdictions apply to the activity and parties involved, and apply the relevant versioned policy set.

The jurisdiction-aware capability must support, as applicable, privacy and data protection, identity and safeguarding, consumer protection, financial promotion and financial services, payments and wallet activity, tax and accounting, records retention and erasure, employment and contractor obligations, accessibility, content and communications, marketplace/commerce, sanctions and restricted-party screening, and cross-border transfers. It must consider the relevant facts (such as user/tenant location, service location, recipient and counterparty locations, transaction route, data-subject location, and provider/network footprint) rather than assuming one global rule applies.

Required design characteristics:
- A central jurisdiction and policy registry with versioned rules, effective dates, authoritative source references, scope, owners, and review dates.
- A policy decision interface that modules can call consistently, with explainable outcomes and traceable evidence.
- Rules for conflicts of law, multiple applicable jurisdictions, territorial scope, and cross-border data or payment flows.
- Automated monitoring for rule changes, expiry, provider restrictions, and policy drift, with controlled rollout and rollback.
- Default-deny or safe-hold behaviour when jurisdiction, legal basis, eligibility, or required controls cannot be determined; no automated agent may invent legal clearance.
- Tenant- and activity-specific enforcement, data minimisation, access controls, retention schedules, and audit trails.
- Human legal/compliance escalation only for genuinely unresolved interpretation or approval matters; routine checks and enforcement should be automated where reliable.

No single registry or automated rule engine can guarantee legal compliance. Jurisdiction rules, legal interpretations, and operational controls must be validated by qualified reviewers for each intended market and kept current. Public launch and regulated activity remain subject to the applicable release gates.
