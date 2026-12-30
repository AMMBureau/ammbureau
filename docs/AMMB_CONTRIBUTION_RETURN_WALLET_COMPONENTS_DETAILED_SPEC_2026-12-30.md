# AMMB Contribution, Return and Wallet Components — Detailed Functional & Operational Specification

**Project:** Africa Muslim Marriage Bureau (AMMB)  
**Document ID:** AMMB-FIN-COMP-SPEC-001  
**Version:** 1.0  
**Date:** 30 December 2026  
**Status:** Design specification — not evidence of production implementation, legal approval, provider connectivity or authorisation.

## 1. Purpose and governing principles

This specification defines the functional, operational, data, security and acceptance requirements for five connected components:

1. Contribution Packages (CP)
2. Autonomous Contribution Calculator (ACC)
3. Autonomous Return on Contribution (AROC)
4. Autonomous Return on Contribution Calculator (AROCC)
5. Autonomous Disbursement to Wallet (ADW)

The components form a controlled lifecycle from published contribution terms through evidence-backed contribution recognition, agreement-based entitlement assessment, deterministic calculation, payment execution, settlement verification and ledger reconciliation.

### 1.1 Non-negotiable principles

- **No implied return:** a contribution does not by itself create a return, repayment, ownership, profit share, investment interest or guaranteed benefit.
- **Agreement before calculation:** return calculations require an approved, executed, versioned agreement and a valid entitlement record.
- **Evidence before recognition:** amounts and non-cash valuations require verifiable evidence and an approved methodology.
- **No payment before controls:** no payable instruction may be executed until all required legal, jurisdictional, contractual, identity, fraud, sanctions (where applicable), liquidity and provider controls pass.
- **No false settlement:** submitted, pending or broadcast transactions are not reported as paid. Payment completion requires provider/network settlement evidence meeting the configured finality policy.
- **No manual routine disbursement:** routine eligible disbursements are intended to be initiated, calculated, submitted, verified and reconciled automatically. This does not bypass mandatory compliance or governance controls. Exceptions are held or escalated; they are not silently overridden.
- **Fail closed:** missing, stale, contradictory or unverifiable facts result in HOLD, REJECT or ESCALATE according to policy.
- **Jurisdiction-aware by design:** rules are evaluated for the relevant parties, activities, entities, assets, providers and territories. Approval in one jurisdiction is not global permission.
- **Least privilege and separation of duties:** package publication, agreement approval, calculation policy changes, treasury configuration and production deployment have distinct permissions.
- **Auditable changes:** material decisions, policy versions, calculation inputs, provider responses and state transitions are recorded in tamper-evident audit records.
- **No secret material in code or documents:** private keys, seed phrases, API secrets and credentials are held only in approved secret-management infrastructure.

## 2. System context and end-to-end lifecycle

### 2.1 Logical sequence

**CP → ACC → AROC → AROCC → ADW → settlement confirmation → ledger reconciliation → recipient statement**

Each component has a bounded responsibility. Downstream components must not silently reinterpret upstream decisions.

### 2.2 Lifecycle overview

1. A package or bespoke agreement is drafted, reviewed, approved and published for an allowed jurisdiction and audience.
2. A contributor selects a package or enters an approved agreement flow and receives the applicable terms before committing.
3. The contribution is recorded with a unique reference and supporting evidence.
4. ACC validates receipt, contributor attribution, currency/asset, valuation, restrictions and reconciliation status.
5. AROC resolves the governing agreement and evaluates whether a return entitlement exists and is currently eligible.
6. AROCC calculates only the amount permitted by the agreement and policy version, creates an immutable payable instruction and records a full calculation trace.
7. ADW independently validates the payable instruction, beneficiary, destination, policy decision, limits, liquidity and provider readiness.
8. The provider submits the transfer. ADW tracks provider and network status until finality is established or an exception is raised.
9. The ledger records the confirmed settlement and reconciles it to the payable instruction, provider record and recipient.
10. The recipient receives a status notification and statement that accurately reflects the final state.

## 3. Shared platform contracts

### 3.1 Common identifiers

Every record must use stable, non-reused identifiers. At minimum:

- `tenant_id` and legal-entity context where applicable
- `contributor_id` / `beneficiary_id`
- `package_id` and immutable `package_version_id`
- `agreement_id` and immutable `agreement_version_id`
- `contribution_id` and `contribution_reference`
- `entitlement_id`
- `calculation_id`
- `payable_instruction_id`
- `disbursement_id`
- `provider_transaction_id`
- `ledger_entry_id`
- `jurisdiction_decision_id`
- `audit_event_id`

Identifiers must not contain secrets or unnecessary personal data.

### 3.2 Common record metadata

Every material record should include creation and update timestamps, actor/service identity, tenant/legal-entity scope, status, schema version, source/provenance, correlation ID, applicable policy versions and audit references. Time values should be stored in UTC; display may use a user-selected locale and time zone.

### 3.3 Money and precision

- Store monetary values as integer minor units or exact decimal types with explicit currency and scale; never use binary floating-point for financial arithmetic.
- Store asset quantities in exact integer base units where possible, with explicit asset/network identifiers and decimals.
- Define rounding mode, precision, conversion source, timestamp and tolerance for every conversion.
- Never combine amounts in different currencies/assets without an approved conversion record.
- Preserve original amount and currency alongside any reporting-currency equivalent.
- Every calculation must be reproducible from immutable inputs and the referenced ruleset.

### 3.4 Event and integration contracts

Use authenticated, versioned events with unique event IDs, timestamps, tenant scope, correlation IDs and schema versions. Consumers must be idempotent. Events should include references and status, not unnecessary sensitive payloads.

Suggested domain events:
- `PackagePublished`, `PackageSuspended`, `PackageRetired`
- `ContributionInitiated`, `ContributionEvidenceReceived`, `ContributionValidated`, `ContributionRejected`, `ContributionReconciled`
- `EntitlementGranted`, `EntitlementHeld`, `EntitlementRevoked`
- `ReturnCalculated`, `PayableInstructionCreated`
- `DisbursementHeld`, `DisbursementSubmitted`, `SettlementConfirmed`, `DisbursementFailed`, `DisbursementReturned`
- `LedgerReconciled`, `RecipientNotified`

Events are not proof of settlement unless the event is backed by the authoritative provider/network evidence defined in ADW.

---

# 4. Component 1 — Contribution Packages (CP)

## 4.1 Mission

CP is the controlled catalogue and lifecycle manager for contribution, sponsorship, support and partnership packages. It presents clear, approved options and their conditions while preventing a package label from being used to imply rights that are not in its approved terms.

## 4.2 Functional capabilities

### A. Package catalogue
- Create, edit, clone, version, submit for review, approve, publish, suspend, retire and archive packages.
- Support public, invitation-only, partner-only and internal packages.
- Support one-time, recurring, milestone-based and in-kind contribution descriptions where legally permitted.
- Support fixed amounts, permitted ranges, custom amounts and non-monetary contributions.
- Support multiple currencies only where the relevant payment and accounting routes are approved.
- Provide accessible descriptions, translations and jurisdiction-specific versions.

### B. Package classification
Every package must be assigned a clear classification, for example:
- Non-return-bearing support contribution.
- Sponsorship or promotional support.
- In-kind contribution.
- Grant or restricted-purpose funding.
- Contractual service/benefit arrangement.
- Return-bearing arrangement requiring separate legal and compliance approval.

Classification must be explicit and must not be inferred from marketing copy. A package may not be published as return-bearing merely because an internal user selects a label.

### C. Terms and disclosures
Each published package must identify:
- Package purpose and intended use.
- Contribution amount, permitted range or valuation method.
- Currency/asset and accepted payment route.
- Whether the contribution is refundable, non-refundable or subject to specific refund terms.
- Whether any benefit is offered and its conditions.
- Whether a separate signed agreement is required.
- Whether a return entitlement exists; default is **no return entitlement** unless an approved agreement explicitly provides one.
- Risks, fees, restrictions, cancellation and dispute routes.
- Applicable jurisdiction, eligibility and effective dates.
- Contact and complaint information.
- Version number and effective date.

### D. Eligibility and availability
- Restrict packages by jurisdiction, contributor category, age/authority requirements where relevant, entity, channel, currency, asset, minimum/maximum amount and campaign period.
- Integrate with the jurisdiction policy engine before display and before acceptance.
- Prevent stale or suspended package versions from being newly accepted.
- Preserve the exact terms shown and accepted by the contributor.

### E. Benefits and fulfilment
- Record any non-financial recognition or deliverable as a defined obligation with owner, due date, evidence and completion status.
- Avoid representing promotional recognition as financial return.
- Link benefits to fulfilment workflows and service-level monitoring.
- Do not promise access, status or outcomes that AMMB cannot deliver.

## 4.3 Package lifecycle

`DRAFT → IN_REVIEW → APPROVED → PUBLISHED → SUSPENDED/RETIRED → ARCHIVED`

A published package update creates a new immutable version. Existing accepted contributions retain the version and terms accepted at the time, unless a lawful amendment process applies.

## 4.4 Core data model

**ContributionPackage**
- package_id, package_code, title, description, classification
- audience, purpose, permitted_contribution_types
- amount_min, amount_max, currency_or_asset_allowlist
- return_bearing_flag (default false), separate_agreement_required
- benefits[], restrictions[], risk_disclosures[]
- jurisdiction_scope[], tenant/legal_entity_scope[]
- status, owner, reviewer, approver
- current_version_id, created_at, updated_at

**PackageVersion**
- package_version_id, package_id, version_number
- complete_terms_snapshot, disclosure_snapshot, locale
- effective_from, effective_to, approval_evidence
- content_hash, publication_timestamp

**PackageAcceptance**
- acceptance_id, contributor_id, package_version_id
- accepted_terms_hash, accepted_at, acceptance_channel
- identity/authority evidence reference, jurisdiction decision reference

## 4.5 Permissions

- Package Author: draft and edit unpublished packages.
- Legal/Compliance Reviewer: review terms and jurisdiction restrictions.
- Finance Reviewer: validate classification, amounts and accounting treatment.
- Publisher: publish only fully approved versions.
- Auditor: read-only access to version history and approvals.
- No single user should author and finally approve a high-risk return-bearing package.

## 4.6 Acceptance criteria

- No package can be published without required classification, disclosures, jurisdiction scope and approvals.
- Return-bearing flag defaults to false and cannot be enabled without approved agreement and compliance evidence.
- Every acceptance stores the exact package version and terms hash.
- Suspended packages cannot accept new contributions.
- Historical accepted terms remain retrievable.
- Public package display never promises guaranteed return or regulatory status.

---

# 5. Component 2 — Autonomous Contribution Calculator (ACC)

## 5.1 Mission

ACC is the evidence-led contribution intake, validation, valuation, attribution and reconciliation service. It determines what has actually been received or delivered and what can be recognised in AMMB's contribution records.

ACC does **not** decide that a contribution earns a return. That decision belongs to AROC under a separate approved agreement.

## 5.2 Functional capabilities

### A. Contribution intake
- Accept contribution records from approved web, mobile, partner, finance and provider channels.
- Support monetary transfers, approved digital assets and eligible in-kind contributions.
- Generate a unique contribution reference before or at intake.
- Capture contributor, package, agreement, purpose restriction, date, currency/asset, declared value and source channel.
- Track pending, partial, completed, reversed, refunded and disputed receipts.
- Prevent anonymous or incomplete contributions where identity, source-of-funds or recordkeeping rules require identification.

### B. Evidence management
- Attach provider receipts, bank references, transaction hashes, invoices, delivery confirmations, valuation reports and authorised attestations.
- Validate file type, malware status, provenance, timestamps and integrity hashes.
- Restrict access to sensitive evidence.
- Maintain evidence retention and deletion rules based on legal requirements.
- Never treat a contributor's self-declared amount as verified receipt without supporting evidence.

### C. Monetary validation
- Verify payment provider status through authenticated provider APIs or trusted statements.
- Match expected and actual amount, currency, payer reference and recipient account.
- Detect duplicates, reversals, chargebacks, partial payments and mismatches.
- Validate transaction finality where digital assets are involved.
- Record fees separately from gross contribution and net received amount.
- Flag third-party payments and source/beneficial-owner mismatches for policy review.

### D. In-kind valuation
- Use approved asset-specific valuation methods and qualified valuation evidence where required.
- Record quantity, condition, ownership/title evidence, restrictions, valuation date, currency and valuation basis.
- Apply independent review thresholds for material or unusual items.
- Do not assign speculative values or treat volunteer time, services or promises as cash receipts.
- Preserve the declared value and independently accepted value separately.

### E. Attribution and allocation
- Attribute contribution to the correct contributor, package, campaign, agreement and legal entity.
- Respect donor restrictions and ring-fenced purposes.
- Prevent cross-tenant or cross-entity leakage.
- Split allocations only under explicit approved rules, preserving gross and allocation detail.
- Keep accounting recognition separate from entitlement eligibility.

### F. Reconciliation
- Reconcile contribution records against provider/bank/wallet statements and ledger entries.
- Run scheduled and event-driven reconciliation.
- Detect unmatched, short, excess, duplicate, reversed and stale records.
- Produce exception queues with reason codes and evidence links.
- Reconcile corrections through linked adjustment entries; never overwrite historical financial facts.

## 5.3 Validation decision

ACC returns one of:
- `ACCEPTED_VERIFIED`: evidence and required checks support recognition.
- `PENDING_EVIDENCE`: required evidence has not arrived.
- `PENDING_SETTLEMENT`: receipt not final.
- `PARTIALLY_VERIFIED`: only a portion is verified.
- `HELD_REVIEW`: discrepancy, risk or policy review required.
- `REJECTED`: invalid, prohibited or unsubstantiated contribution.
- `REVERSED`: previously received amount was reversed or returned.
- `RECONCILED`: verified receipt matched to authoritative financial records.

No downstream return calculation may treat pending or rejected contributions as eligible principal unless the governing agreement and approved policy expressly define another lawful basis.

## 5.4 Core data model

**ContributionRecord**
- contribution_id, contribution_reference, contributor_id
- package_id, package_version_id, agreement_id (optional)
- contribution_type, gross_amount, net_amount, currency_or_asset
- received_at, provider_reference, transaction_reference
- declared_value, accepted_value, valuation_method_id
- purpose_restriction, allocation_details
- validation_status, reconciliation_status
- jurisdiction_decision_id, evidence_bundle_id
- created_at, updated_at, schema_version

**ContributionEvidence**
- evidence_id, contribution_id, evidence_type
- secure_object_reference, content_hash, issuer/source
- captured_at, verification_status, reviewer/reference
- retention_class, access_policy

**ValuationRecord**
- valuation_id, contribution_id, asset_description
- quantity, unit, valuation_method, source_reference
- valuation_currency, valuation_amount, valuation_timestamp
- assessor, independent_review_status, limitations

**ReconciliationRecord**
- reconciliation_id, contribution_id, statement_reference
- expected_amount, observed_amount, difference
- match_status, reason_code, reconciled_at, evidence_reference

## 5.5 Calculation rules

- No implicit conversion between currencies or assets.
- No use of stale exchange rates or unapproved price sources.
- Gross amount, fees, net amount and adjustments remain separately traceable.
- Rounding is explicit and deterministic.
- Duplicate detection uses provider reference, transaction hash, amount/date and other risk signals; a possible duplicate is held, not silently discarded.
- Corrections are append-only adjustment records with reason, actor and approval.

## 5.6 Acceptance criteria

- Every contribution has a unique reference and provenance.
- No pending/unverified receipt is represented as settled.
- Duplicate, reversed and mismatched receipts are detected and held.
- Non-cash valuations retain method, evidence and reviewer.
- Reconciliation exceptions are measurable and actionable.
- Tenant, entity and purpose restrictions are enforced.
- All material changes produce audit events.

---

# 6. Component 3 — Autonomous Return on Contribution (AROC)

## 6.1 Mission

AROC is the contractual entitlement and policy decision service. It determines whether a contributor has an enforceable entitlement under a specific, approved and executed agreement, and under what conditions.

AROC is a rules and eligibility engine, not a marketing tool and not an independent source of legal rights.

## 6.2 Required agreement conditions

Before an arrangement can be considered return-bearing, the system must have:
- An identified contracting legal entity and counterparty.
- A complete, versioned agreement executed by authorised parties.
- Verified authority and identity checks appropriate to the arrangement.
- Clear contribution basis and evidence requirements.
- Explicit return formula or objectively determinable calculation method.
- Payment schedule, conditions, caps and exclusions.
- Risk, loss, delay, termination and dispute provisions.
- Jurisdictional legal/compliance review and required authorisations.
- Approved accounting, tax and reporting treatment.
- Validity period and amendment/renewal process.

If any mandatory item is missing, AROC must not grant an eligible entitlement.

## 6.3 Entitlement classes

The system may support configurable classes, subject to legal approval, such as:
- No return entitlement.
- Fixed contractual payment obligation.
- Variable contractual payment obligation.
- Revenue-linked contractual obligation.
- Milestone- or performance-conditioned obligation.
- Reimbursement/refund obligation.
- Non-financial benefit only.

These labels are system classifications, not legal conclusions. The actual legal nature of an arrangement must be determined by qualified reviewers in each relevant jurisdiction. AROC must not relabel an investment, deposit, security, loan, collective investment or regulated financial product to avoid regulation.

## 6.4 Eligibility evaluation

AROC evaluates:
1. Agreement identity, version and execution status.
2. Agreement effective date and expiry.
3. Contributor/beneficiary eligibility.
4. ACC contribution verification and qualifying amount.
5. Conditions precedent and ongoing covenants.
6. Payment period and accrual rules.
7. Caps, thresholds, exclusions and prior payments.
8. Disputes, suspension, default, termination or clawback conditions.
9. Jurisdiction policy-engine decision.
10. Required approvals and evidence freshness.

Decision values:
- `ELIGIBLE`
- `NOT_ELIGIBLE`
- `PENDING_CONDITION`
- `HELD_COMPLIANCE`
- `HELD_DISPUTE`
- `SUSPENDED`
- `EXPIRED`
- `TERMINATED`

A decision must include reason codes, agreement version, policy versions, evidence references, evaluation timestamp and next review date where relevant.

## 6.5 Entitlement lifecycle

`DRAFT → REVIEW → APPROVED → EXECUTED → ACTIVE → ELIGIBILITY_CHECKED → PAYABLE/HELD → SETTLED/CLOSED`

An entitlement may also be suspended, disputed, amended, expired or terminated. Changes must not silently rewrite past periods or settled amounts.

## 6.6 Controls and governance

- Legal and compliance approval is mandatory for each return-bearing product type and jurisdiction.
- Agreement templates must be version controlled and reviewed on material law changes.
- Conflicts between contract terms and policy rules cause a hold and legal escalation.
- No administrator may manually override a failed statutory or jurisdictional prohibition.
- Exceptions must be reason-coded, time-limited, approved by authorised roles and audited.
- AROC must not promise a return, predict investment performance or represent a return as guaranteed unless the exact contractual obligation has been lawfully approved and the public disclosure accurately states its risks and conditions.
- Changes to formulas require impact analysis, regression testing, approval and effective-date controls.

## 6.7 Core data model

**Agreement**
- agreement_id, agreement_type, legal_entity_id, counterparty_id
- agreement_version_id, executed_document_reference, content_hash
- jurisdiction_scope, governing_law, effective_from, effective_to
- entitlement_class, contribution_basis, formula_id
- conditions, caps, exclusions, payment_schedule
- approvals, execution_status, dispute_status

**Entitlement**
- entitlement_id, agreement_id, contributor_id, beneficiary_id
- qualifying_contribution_ids, eligible_basis
- entitlement_status, effective_period, next_evaluation_at
- decision_reason_codes, policy_decision_id, evidence_references

**EntitlementDecision**
- decision_id, entitlement_id, outcome
- agreement_version_id, ruleset_version, jurisdiction_decision_id
- input_snapshot_hash, reason_codes, evaluated_at, evaluator_version

## 6.8 Acceptance criteria

- No entitlement exists without a valid executed agreement and approvals.
- Non-return-bearing contributions remain non-return-bearing.
- Expired, disputed, suspended or prohibited arrangements cannot produce payable amounts.
- Decisions are reproducible and explainable.
- Formula changes are versioned and cannot retroactively alter settled obligations without lawful amendment.
- Each decision records evidence, jurisdiction and rule versions.

---

# 7. Component 4 — Autonomous Return on Contribution Calculator (AROCC)

## 7.1 Mission

AROCC is the deterministic calculation service that converts an eligible AROC entitlement and verified ACC contribution data into a calculation record and, where permitted, a payable instruction for ADW.

AROCC does not create legal entitlement. It calculates only what AROC has established under an approved agreement.

## 7.2 Inputs

- Active entitlement and agreement version.
- Verified qualifying contribution records from ACC.
- Approved formula and formula version.
- Calculation period and cut-off timestamp.
- Prior calculations, payments, reversals and adjustments.
- Applicable currency/asset and conversion rules.
- Caps, thresholds, exclusions, withholding and fee rules where lawful.
- Jurisdiction policy decision and evidence freshness.
- Approved rounding and precision policy.

## 7.3 Calculation process

1. Validate entitlement status and agreement execution.
2. Confirm calculation period and effective dates.
3. Load only qualifying, verified contribution records.
4. Apply the approved formula and period basis.
5. Apply caps, floors, thresholds and exclusions.
6. Deduct prior settled payments and valid adjustments to prevent overpayment.
7. Apply approved withholding, fees or tax treatment only where confirmed by qualified policy.
8. Apply exact arithmetic and documented rounding.
9. Check payment schedule, minimum threshold and due date.
10. Generate a reproducible calculation trace.
11. Request current jurisdiction and compliance decision.
12. If all checks pass, create a unique payable instruction; otherwise produce a held calculation with reason codes.

## 7.4 Formula governance

- Formula definitions are versioned, immutable once used and approved before activation.
- Each formula has a plain-language description, mathematical definition, input schema, output currency/asset, rounding rule, effective period, test vectors and approval record.
- No user-entered formula may be executed in production.
- No hidden compounding, reinvestment, reinvestment election or automatic rollover is permitted unless explicitly described in the approved agreement and lawfully authorised.
- The system must not invent missing inputs or use estimated amounts as verified facts.
- Recalculation creates a new calculation version linked to the prior record; it never overwrites the original.
- Negative, out-of-range, overflow, NaN, infinity or unsupported precision results are rejected.

## 7.5 Calculation outputs

**CalculationRecord**
- calculation_id, entitlement_id, agreement_version_id
- period_start, period_end, calculated_at
- qualifying_contribution_refs[]
- input_snapshot_hash, formula_id, formula_version
- gross_amount, adjustments, withholding, fees, net_payable
- currency_or_asset, precision, rounding_mode
- jurisdiction_decision_id, outcome, reason_codes
- calculation_trace_reference, reviewer/approval evidence if required

Outcomes:
- `CALCULATED_ELIGIBLE`
- `ZERO_DUE`
- `HELD_INPUT`
- `HELD_POLICY`
- `HELD_COMPLIANCE`
- `REQUIRES_REVIEW`
- `REJECTED`

## 7.6 Payable instruction

A payable instruction is created only for an eligible positive amount and must include:
- Unique payable_instruction_id and idempotency key.
- Beneficiary identity reference and verified beneficiary profile.
- Verified wallet destination reference, not a free-text address.
- Amount, currency/asset, network and precision.
- Agreement, entitlement and calculation references.
- Due date, expiry, limits and policy decision.
- Allowed provider route and payment purpose.
- Integrity signature or equivalent trusted attestation.
- Creation timestamp and instruction version.

The instruction is immutable. A change requires cancellation and issuance of a new instruction with a linked audit trail.

## 7.7 Acceptance criteria

- Same immutable inputs and versions produce the same result.
- Every amount is traceable to an agreement, entitlement and qualifying contribution.
- Duplicate calculation runs do not create duplicate payables.
- Prior settled payments and reversals are accounted for.
- Unsupported precision or missing mandatory input causes a hold/reject.
- No payable is created when AROC or jurisdiction controls do not pass.
- All formula versions have approved test vectors and boundary tests.

---

# 8. Component 5 — Autonomous Disbursement to Wallet (ADW)

## 8.1 Mission

ADW is the controlled payment execution, settlement verification and reconciliation service. It receives immutable payable instructions from AROCC and executes eligible routine disbursements through approved wallet/payment providers.

ADW must not calculate entitlement, alter payable amounts or select an unverified beneficiary destination.

## 8.2 Beneficiary wallet registry

A wallet destination must be represented by a verified registry record:
- beneficiary_id and ownership/authority evidence reference
- asset and network identifiers
- canonical destination address
- verification method and verification timestamp
- risk status and permitted transaction limits
- effective dates and status
- change history and cooling-off controls where required

Controls:
- Verify beneficiary control or lawful authority using an approved method appropriate to the wallet type.
- Validate address syntax and network compatibility.
- Use allowlisted networks, assets, contracts and providers.
- Prevent address substitution and clipboard-based manual entry in routine workflows.
- Apply step-up verification and delay/cooling-off for sensitive destination changes where risk policy requires.
- Never expose private keys, seed phrases or signing secrets to the application or ordinary operators.
- Reject unsupported, sanctioned, blocked or otherwise prohibited destinations according to applicable policy.

## 8.3 Automated pre-disbursement checks

For each payable instruction, ADW independently verifies:
1. Authenticity and integrity of the instruction.
2. Idempotency and duplicate-payment status.
3. Instruction expiry and amount limits.
4. AROC entitlement and AROCC calculation references.
5. Beneficiary identity and wallet verification.
6. Asset/network/provider allowlists.
7. Jurisdiction policy decision freshness.
8. Applicable compliance and fraud screening.
9. Liquidity and treasury availability.
10. Velocity, concentration and exposure limits.
11. Provider operational status and fee estimate.
12. Required accounting and reporting metadata.

A failed, unavailable or inconclusive mandatory check results in HOLD or REJECT. A retry is permitted only for transient technical conditions and within bounded retry policy.

## 8.4 Execution workflow

1. Receive payable instruction through authenticated channel.
2. Validate schema, signature/attestation, origin and version.
3. Check idempotency key; return prior status for duplicates.
4. Resolve beneficiary's verified wallet destination.
5. Run policy, compliance, risk, limits and liquidity checks.
6. Select an approved route using deterministic routing policy.
7. Obtain provider quote/fee and enforce maximum fee/slippage.
8. Submit through the authenticated provider adapter.
9. Store provider transaction reference and submission evidence.
10. Poll or consume authenticated callbacks for status.
11. Verify settlement/finality against authoritative provider or network evidence.
12. Post settlement records to ledger only at the configured confirmed state.
13. Reconcile amount, fees, destination, asset, network and reference.
14. Notify recipient and update statement.
15. Escalate unresolved or contradictory states automatically.

## 8.5 Disbursement state machine

Primary states:
- `CREATED`
- `VALIDATING`
- `ELIGIBLE`
- `SUBMITTED`
- `PENDING_SETTLEMENT`
- `CONFIRMED`
- `RECONCILED`
- `NOTIFIED`

Exception states:
- `HELD`
- `RETRY_SCHEDULED`
- `FAILED_FINAL`
- `RETURNED`
- `CANCELLED`
- `EXPIRED`
- `RECONCILIATION_EXCEPTION`

State transitions must be explicit, validated and audited. A submitted transaction must never be shown as completed. A timeout after submission is an uncertain outcome: query the provider/network before retrying to avoid duplicate payment.

## 8.6 No-manual routine operation

The target operating model is fully automated for routine eligible payments:
- No manual payment initiation.
- No manual calculation or re-keying of amounts.
- No copy-and-paste of wallet addresses.
- No per-payment manual approval where the transaction falls within pre-approved policy and controls.
- No manual routine settlement matching or ledger reconciliation.
- Automated notifications and statements.

However:
- Legal, regulatory, sanctions, fraud, security and provider requirements remain mandatory.
- Exceptions must be held, rejected or routed to authorised review.
- A human reviewer may resolve evidence or policy exceptions where legally permitted; they cannot bypass mandatory prohibitions.
- Emergency pause, circuit breaker and incident response controls must remain available.
- Treasury funding and liquidity must be pre-positioned under approved governance; automation cannot spend funds that are not available.

## 8.7 Provider adapter contract

Each provider adapter must implement:
- Authentication and credential rotation integration.
- Capability discovery: supported assets, networks, limits and jurisdictions.
- Address and network validation.
- Fee/quote retrieval.
- Idempotent submission or equivalent duplicate protection.
- Transaction status lookup.
- Authenticated webhook/callback verification and replay protection.
- Settlement/finality evidence retrieval.
- Refund/return/reversal status where supported.
- Rate-limit handling, timeouts and bounded retries.
- Health checks, observability and circuit breaker support.

Provider-specific behaviour must not leak into core entitlement logic. Provider onboarding requires due diligence, contract review, security assessment, test environment verification and production acceptance.

## 8.8 Ledger and reconciliation

The ledger must preserve:
- Payable liability creation.
- Disbursement submission.
- Confirmed settlement.
- Provider/network fees.
- Exchange or conversion differences.
- Returned, reversed or failed payments.
- Reconciliation adjustments.

Use balanced accounting entries and an approved chart of accounts. The exact accounting treatment must be established by qualified finance/accounting professionals for each legal entity and jurisdiction.

Reconciliation compares payable instruction, provider record, network/settlement evidence, wallet destination, amount, fee and ledger entries. Differences create exceptions; they are not silently netted or overwritten.

## 8.9 Security controls

- Use HSM, MPC or provider-managed signing with least-privilege policies.
- Separate treasury funding, signing, policy administration and audit roles.
- Apply transaction limits, velocity limits and destination allowlists.
- Protect webhook endpoints with authentication, signatures, timestamp windows and replay detection.
- Encrypt sensitive data in transit and at rest.
- Rotate credentials and revoke compromised credentials promptly.
- Keep secrets out of source, logs, tickets and public docs.
- Monitor unusual destinations, repeated failures, high-risk amounts and provider anomalies.
- Maintain emergency stop, key/provider revocation and incident response procedures.
- Independently review critical smart contracts and payment integrations where applicable.

## 8.10 Acceptance criteria

- Duplicate instructions cannot create duplicate payments.
- Unverified destinations cannot receive funds.
- Wrong network/asset combinations are rejected.
- Timeouts after submission trigger status resolution, not blind resubmission.
- Payment is marked confirmed only after configured settlement/finality evidence.
- Ledger entries reconcile to authoritative provider records.
- Failed and held payments are visible with reason codes.
- Provider outages trigger circuit breakers and safe holds.
- No secret key material is stored in application code or logs.
- Routine eligible payments proceed without manual handling while all mandatory controls remain active.

---

# 9. Jurisdiction policy engine integration

All five components must consult the AMMB Autonomous Jurisdiction Policy Engine at the relevant decision points.

### 9.1 Context dimensions

Policy context should include, where relevant:
- Contributor, beneficiary and counterparty locations/residencies.
- AMMB contracting legal entity and place of establishment.
- Place where solicitation, acceptance and performance occur.
- Payment origin/destination and provider location.
- Asset, network and custody model.
- Purpose and economic substance of the arrangement.
- Data subjects, processing locations and data transfers.
- Marketing channel and audience.
- Relevant dates and effective law/policy versions.

### 9.2 Enforcement outcomes

- `ALLOW`: all required conditions pass.
- `RESTRICT`: only specified reduced functionality is permitted.
- `HOLD`: missing, stale or uncertain evidence; no progression.
- `ESCALATE`: qualified legal/compliance decision required.
- `DENY`: prohibited activity or failed mandatory requirement.

Policy decisions must be recorded with inputs, rule versions, evidence references, reason codes and expiry/recheck time. Stale decisions must be re-evaluated before execution.

## 10. Cross-component permissions and separation of duties

| Role | Permitted responsibilities | Restrictions |
|---|---|---|
| Package Author | Draft package and disclosures | Cannot self-approve high-risk package |
| Legal/Compliance Reviewer | Review legal classification, terms and jurisdiction | Cannot alter financial ledger |
| Finance Reviewer | Review valuation, reconciliation and accounting mappings | Cannot change legal entitlement |
| Agreement Approver | Approve authorised agreement versions | Must be separated from author where required |
| Formula Administrator | Propose formula versions and test vectors | Cannot activate own formula alone |
| Treasury Policy Admin | Configure approved limits and routes | Cannot alter beneficiary entitlement |
| ADW Service Identity | Execute validated payable instructions | Cannot create entitlement or change amount |
| Auditor | Read evidence and audit trails | No operational write access |
| Incident Responder | Pause affected route and investigate | Cannot bypass legal prohibitions |

Production permissions must be tenant-scoped, entity-scoped and time-bound where appropriate. Privileged actions require strong authentication and audit.

## 11. Observability, reporting and operational controls

Required operational dashboards and reports:
- Packages by status, type, jurisdiction and version.
- Contributions by status, channel, currency/asset and reconciliation age.
- Unverified evidence and valuation exceptions.
- Active agreements and entitlements by status and expiry.
- Calculations by outcome, period and formula version.
- Payables by status, due date, amount and age.
- Disbursement success, hold, failure, return and settlement latency.
- Provider availability, fees, error rates and circuit-breaker state.
- Ledger reconciliation breaks and ageing.
- Jurisdiction decisions and policy changes.
- Access, privileged actions and security incidents.

Suggested service indicators include contribution verification time, unreconciled balance, calculation reproducibility rate, duplicate prevention rate, settlement confirmation latency, reconciliation completion rate, held-payment ageing and notification delivery. Targets must be set only after baseline measurement and operational capacity review.

## 12. Failure handling and recovery

- Use idempotency keys for every command that can create a financial effect.
- Use transactional outbox/inbox patterns or equivalent reliable event delivery.
- Apply bounded retries with exponential backoff and jitter for transient failures.
- Do not retry an uncertain payment submission until provider/network status is resolved.
- Use dead-letter queues with alerting and controlled replay.
- Maintain immutable audit history and append-only correction records.
- Back up critical records and test restoration.
- Reconcile provider statements independently of application events.
- Use circuit breakers for provider, network and policy-engine outages.
- A policy-engine outage must not cause payments to proceed on stale assumptions.
- A ledger outage must prevent a payment from being reported as fully reconciled; settlement state and accounting state remain distinct.

## 13. Privacy, retention and data rights

- Collect only data necessary for contribution, contract, payment, compliance and accounting purposes.
- Separate identity evidence from general application profiles.
- Restrict access by role, purpose, tenant and legal entity.
- Encrypt sensitive records and use secure evidence references.
- Apply retention schedules based on applicable laws and legitimate recordkeeping obligations.
- Support data access, correction, export and erasure workflows where legally applicable.
- Where financial, fraud-prevention or legal records must be retained, document the legal basis, scope and retention period rather than promising unconditional deletion.
- Do not place personal data, wallet secrets or identity documents in public logs or blockchain transactions.

## 14. Security and abuse threat model

Threat scenarios include:
- Forged contribution receipts or manipulated valuations.
- Duplicate or replayed contribution/payment events.
- Account takeover or beneficiary impersonation.
- Wallet destination substitution.
- Compromised provider credentials or webhook secrets.
- Insider manipulation of package terms, agreements or formulas.
- Cross-tenant data access or payment leakage.
- Fraudulent chargebacks, reversals or false settlement callbacks.
- Price/oracle manipulation and stale conversion rates.
- Policy-engine bypass or stale jurisdiction decisions.
- Denial of service against provider, ledger or policy services.

Controls must be mapped to threats, tested, monitored and reviewed after incidents or material system changes.

## 15. Testing and release gates

### 15.1 Required test layers
- Unit tests for package rules, validations, formula arithmetic and state transitions.
- Property-based and boundary tests for financial arithmetic.
- Contract tests for events, provider adapters and policy engine.
- Integration tests for contribution receipt and reconciliation.
- End-to-end tests across CP → ACC → AROC → AROCC → ADW.
- Idempotency and replay tests.
- Multi-tenant and legal-entity isolation tests.
- Permission and separation-of-duties tests.
- Security tests, threat modelling and penetration testing.
- Failure injection for timeouts, duplicate callbacks, provider outages and uncertain submission.
- Ledger balancing and independent reconciliation tests.
- Accessibility, localisation and privacy tests.

### 15.2 Production go/no-go gates
Production activation is blocked until:
1. Canonical source and reproducible build are available.
2. Data schemas and migrations are reviewed.
3. Legal entity, product classification and jurisdiction approvals are documented.
4. Required licences, registrations or exemptions are confirmed by qualified counsel.
5. Provider contracts, due diligence and live account permissions are verified.
6. Treasury and custody controls are independently assessed.
7. Security testing and remediation are complete.
8. Formula and accounting policies are approved.
9. End-to-end tests and failure recovery tests pass.
10. Monitoring, alerting, incident response, backup and rollback are operational.
11. User-facing terms, privacy notices and complaints processes are approved.
12. A controlled pilot is accepted with evidence before broader release.

A design document, passing unit tests or a successful sandbox transaction alone is not production authorisation.

## 16. Delivery plan and dependencies

### Phase A — Governance and product definition
- Confirm legal entities, jurisdictions, use cases and permitted contribution types.
- Approve classifications, public disclosures and agreement templates.
- Define chart of accounts, data retention and risk appetite.
- Establish ownership and approval matrix.

### Phase B — CP and ACC foundations
- Implement package catalogue/versioning and acceptance evidence.
- Implement contribution intake, evidence, validation and reconciliation.
- Integrate approved payment receipt sources.
- Validate tenant/entity/purpose isolation.

### Phase C — AROC and AROCC
- Implement agreement registry and entitlement decisions.
- Approve formula registry and deterministic calculation engine.
- Build reproducibility, adjustment and payable-instruction controls.
- Complete legal, finance and compliance test cases.

### Phase D — ADW sandbox and controlled pilot
- Implement beneficiary wallet registry and provider adapter interface.
- Complete secure signing, idempotency, settlement verification and ledger integration.
- Test with provider sandbox and controlled low-risk pilot only after approvals.
- Verify automated holds, circuit breakers, reconciliation and notifications.

### Phase E — Production readiness
- Complete independent audits and legal approvals.
- Confirm provider production access and jurisdiction availability.
- Complete operational acceptance, support, incident and recovery readiness.
- Authorise production activation by accountable governance body.

Phases may be developed in parallel where dependencies allow, but later-stage financial execution must remain disabled until prerequisite gates pass.

## 17. Open decisions requiring formal approval

The following must not be silently assumed:
- Legal entities that will contract with contributors and partners.
- Initial jurisdictions and permitted cross-border flows.
- Whether any return-bearing arrangement will be offered at all.
- Legal classification and authorisation requirements for each arrangement.
- Accepted contribution currencies/assets and payment providers.
- Accounting treatment and reporting currency.
- Valuation standards for in-kind contributions.
- Wallet custody/signing model and approved networks.
- Beneficiary verification method and destination-change controls.
- Payment limits, fees, timing, liquidity and exception thresholds.
- Refund, chargeback, reversal and dispute treatment.
- Tax withholding and reporting requirements.
- Record retention and privacy legal bases.
- Who has authority to approve package, agreement, formula and provider changes.

## 18. Definition of done

A component is not “implemented” merely because its design or UI exists.

Each component must be reported with distinct statuses:
- **Specified:** requirements and design documented.
- **Implemented:** code and configuration exist in the canonical repository.
- **Tested:** required tests pass with recorded evidence.
- **Integrated:** dependent services and providers work together in a verified environment.
- **Approved:** legal, compliance, finance, security and governance approvals are recorded where required.
- **Operational:** monitoring, support, recovery and runbooks are active in the intended environment.
- **Production-authorised:** formal release gates are satisfied and accountable approval is recorded.

No component may be labelled operational or production-ready without evidence for the relevant status.

## 19. Glossary

- **Contribution:** monetary or eligible non-monetary support recorded under applicable terms.
- **Package:** published set of contribution terms and disclosures.
- **Agreement:** executed contract governing rights and obligations.
- **Entitlement:** a conditional right or obligation established under an approved agreement.
- **Payable instruction:** immutable instruction for an amount determined to be due and eligible for payment.
- **Settlement:** authoritative confirmation that a payment has completed under the applicable provider/network finality rules.
- **Reconciliation:** matching and explaining records across source, provider, settlement and ledger.
- **Jurisdiction decision:** recorded policy outcome for a defined activity and context.
- **Idempotency:** property ensuring repeated processing of the same instruction does not create duplicate financial effects.

---

## 20. Public-facing disclosure

This specification is an internal product and engineering design. It does not constitute an offer to invest, an invitation to deposit funds, financial advice, a guarantee of return, a promise of wallet payment or evidence of licensing, regulatory approval or production availability.

Any public contribution package or return-bearing arrangement must be separately reviewed and approved for its intended jurisdiction and audience. Contributors must rely on the actual approved terms and executed agreements, not this technical specification.

**AMMB official public channels**
- YouTube: https://www.youtube.com/@AFRICAMUSLIMMARRIAGEBUREA
- Telegram Community / Group: https://t.me/+fS1X3SoQBOowNjM0
- TikTok: https://www.tiktok.com/@africa.muslim.mar?lang=en
- Telegram Broadcast Channel: https://t.me/+kD4NlSQotGUzMTM0

**Document owner:** AMMB Product, Finance and Governance  
**Review required:** Legal, Compliance, Finance, Security, Privacy and Engineering  
**Status:** Design specification; operational implementation must be independently evidenced.
