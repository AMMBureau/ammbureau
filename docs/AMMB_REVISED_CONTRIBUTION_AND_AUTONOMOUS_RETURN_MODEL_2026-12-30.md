# AMMB revised contribution and autonomous return model

**Decision record:** 30 December 2026  
**Research baseline:** Round665 — global monetization and partner ROI research, 28 December 2026  
**Status:** Product-direction decision and architecture specification. This document is not legal clearance, an investment offer, a financial forecast, or evidence of deployed capability.

## 1. Decision and supersession

AMMB adopts four primary components for contribution and partner-return management:

1. **Contribution Packages (CP)**
2. **Autonomous Contribution Calculator (ACC)**
3. **Autonomous Return on Contribution (AROC)**
4. **Autonomous Return on Contribution Calculator (AROCC)**

Round665 remains the global research and evidence baseline. This document revises the product method and reorganises the earlier broad support/ROI architecture under the four components. Earlier package and financing ideas are not automatically approved for launch.

The model is contribution-centred, not investment-first. A contribution does not automatically create a financial return. Its package classification and signed terms determine whether it is philanthropic, sponsorship, in-kind, repayable, revenue-participating, profit-sharing, equity/security-related, or another reviewed arrangement.

## 2. Component responsibilities

| Component | Primary question | Responsibility | Output |
|---|---|---|---|
| Contribution Packages | What can a contributor provide, and under what terms? | Catalogue and govern contribution opportunities | Versioned package, eligibility, benefits, obligations and terms |
| ACC | What was actually contributed, and what value can be recognised? | Capture, validate, value, classify and reconcile contributions | Evidence-backed contribution ledger and valuation record |
| AROC | What return or benefit is contractually due, if any? | Govern return classification and entitlement lifecycle | Entitlement, benefit or explicit no-return outcome |
| AROCC | How much is due, when, and how is it calculated? | Deterministically calculate, reconcile and report amounts | Calculation statement, payable amount and exception status |

Shared services include partner onboarding and due diligence; agreement registry; identity and beneficial ownership; jurisdiction and eligibility policy; accounting ledger; revenue/cost data ingestion; tax and withholding; risk/compliance; approvals; payout orchestration; statements; audit; disputes; notifications; analytics; and MAC-managed integrations and secret references.

## 3. Contribution Packages (CP)

### 3.1 Initial package families

Packages are configurable by market, funding need, partner type and legal approval. Do not hard-code universal prices or publish a package merely because it exists internally.

| Family | Contribution form | Default return classification |
|---|---|---|
| Community contribution | One-time or recurring monetary support | No financial return; optional non-financial acknowledgement |
| Mission patronage | Larger or recurring philanthropic contribution | No financial return; agreed impact reporting/recognition |
| Programme sponsorship | Funding a defined event, campaign or programme | Contractual sponsorship deliverables; not investment ROI |
| Institutional partnership | Funding, facilities, staff time or joint programme delivery | Defined collaboration benefits; no automatic financial return |
| In-kind contribution | Cloud credits, software, equipment, professional services, facilities or media | Recognition/service exchange; no automatic financial return |
| Restricted programme grant | Funding limited to approved activities and budget lines | Grant outcomes and reporting; no commercial return unless a separate reviewed instrument exists |
| Recoverable contribution | Funds repayable on explicitly defined conditions | Repayment obligation under approved contract; legal/accounting review required |
| Revenue participation | Eligible capital or commercial contribution exchanged for a share of defined receipts | Contractual revenue participation; potentially regulated; separate approval required |
| Profit participation | Contribution to a properly structured venture or partnership | Share of actual defined distributable profit/loss under reviewed terms |
| Equity or other regulated financing | Capital under a legally valid security or ownership instrument | Rights and returns only under approved offering and applicable law |

The catalogue must support country, entity, partner-type and legal-approval feature gates. Internal catalogue presence is not permission to solicit or accept a contribution.

### 3.2 Package record minimum fields

- Stable package ID, version, status and owning AMMB entity.
- Name, description, intended purpose and contribution category.
- Accepted form: fiat, supported digital asset (only if approved), goods, services, credits, facilities or other.
- Suggested amount/range or valuation guidance, currency, recurring frequency and limits where lawful.
- Contributor eligibility, geography, entity type and due-diligence tier.
- Restricted/unrestricted designation and permitted-use budget.
- Recognition, access, service deliverables and exclusions.
- Return classification: NONE, NON_FINANCIAL, REPAYMENT, REVENUE_SHARE, PROFIT_SHARE, EQUITY_OR_SECURITY or OTHER_REVIEWED.
- Formula/agreement reference where applicable; never infer a return rate from marketing text.
- Milestones, acceptance evidence, cancellation/refund, expiry and dispute terms.
- Legal, tax, accounting, compliance and (where claimed) Sharia approvals with effective dates.
- Publication channel, visibility and locale translations.

### 3.3 Non-negotiable distinctions

- Donation/grant is not an investment.
- Sponsorship deliverables are not financial ROI.
- In-kind value is not cash received and is not liquidity.
- A pledge is not a settled contribution.
- A repayable contribution is not automatically equity or profit share.
- Revenue share is not profit share.
- No package may imply guaranteed matchmaking, marriage, user access, verification approval, safety outcomes or privileged moderation.
- No package may purchase access to private member data or influence over matching and safeguarding.

## 4. Autonomous Contribution Calculator (ACC)

ACC is the contribution intake, valuation, validation and ledger subsystem. “Autonomous” means automated workflow and deterministic rules with evidence and exception controls. It does not mean accepting unverified values or allowing an AI agent to invent valuations.

### 4.1 Supported contribution dimensions

1. **Cash/settled monetary:** amount, currency, payment reference, settlement date, fees, refunds and restrictions.
2. **Goods/equipment:** item, quantity, condition, ownership, receipt, fair-value evidence, delivery and acceptance.
3. **Professional services/labour:** service category, hours or deliverables, agreed rate or independent valuation basis, evidence and acceptance.
4. **Technology/infrastructure:** service or credit type, quantity, term, usage, restrictions, market reference and expiry.
5. **Facilities/media/distribution:** use period, capacity, deliverables, fair-value basis and evidence.
6. **Milestone-based contribution:** contracted milestone, evidence, acceptance and partial/completion status.
7. **Recurring contribution:** schedule, each settled occurrence, failure, cancellation and reconciliation.

### 4.2 ACC must keep distinct values

- **Pledged value:** declared/promised, not yet received.
- **Received gross value:** evidence-backed amount/value received.
- **Direct fees and costs:** payment, delivery or acceptance costs where applicable.
- **Recognised contribution value:** amount accepted under the package's accounting/valuation policy.
- **Restricted value:** recognised amount restricted to a specified purpose.
- **Cash available value:** cleared cash available after applicable holds and restrictions.
- **In-kind value:** recognised non-cash value, shown separately.
- **Rejected/disputed value:** unsupported, declined or contested amount.

For cash, recognised contribution is based on settled funds net of reversals and treatment defined by accounting policy. For non-cash contributions, record valuation source, date, method, assumptions, reviewer/approver and evidence. Do not treat volunteer labour, donated goods or expiring cloud credits as cash or automatically assign a tax-deductible value.

### 4.3 ACC workflow

1. Select package and read versioned terms.
2. Create contributor/partner record and complete proportionate onboarding.
3. Submit contribution declaration and evidence.
4. Validate amount, currency, ownership, provenance, restrictions, sanctions/AML triggers and package compatibility as applicable.
5. Confirm receipt/settlement or physical/service acceptance.
6. Apply valuation policy; route unsupported, high-value or non-standard valuations for review.
7. Reconcile payment, bank, provider, inventory or service evidence.
8. Post an append-only ledger event and produce a contribution receipt/statement.
9. Update package milestones and downstream AROC eligibility.
10. Handle refunds, reversals, disputes and corrections with compensating entries; never silently overwrite history.

### 4.4 ACC outputs

Contributor contribution statement; AMMB contribution ledger; package utilisation; restricted-fund balance; in-kind inventory/usage; outstanding pledges; reconciliation exceptions; valuation evidence report; and eligible contribution basis passed to AROC/AROCC.

## 5. Autonomous Return on Contribution (AROC)

AROC is the policy and entitlement framework. It determines whether a contribution earns any return, the nature of that return, the governing agreement and conditions. It is not a promise that every contributor receives money.

### 5.1 Return classes

| AROC class | What the contributor may receive | Calculation treatment |
|---|---|---|
| No financial return | Acknowledgement, impact report or mission satisfaction | No monetary entitlement; AROCC returns zero financial due |
| Non-financial benefit | Agreed recognition, event access, service credits or sponsorship deliverables | Track fulfilment, expiry and delivery; do not label ROI |
| Repayment | Principal or other amount due under a recoverable agreement | Track principal, conditions, due dates, repayment and outstanding balance |
| Revenue participation | Contract-defined share of eligible collected revenue | Calculate from reconciled eligible net receipts, contract rate, cap and term |
| Profit participation | Contract-defined share of actual distributable profit | Calculate only after approved accounts, cost allocation, reserves and loss treatment |
| Equity/security return | Dividend, distribution, sale/exit or other rights attached to a valid instrument | Track only under the approved entity/instrument and applicable securities rules |
| Other reviewed return | Specific non-standard contractual outcome | Disabled until legal, accounting, tax and compliance approval is recorded |

### 5.2 AROC governance

Each entitlement must point to a signed agreement, package version, contributor, accepted contribution record, approved legal classification, applicable jurisdiction, effective dates, calculation policy version and dispute/termination rules.

AROC must prevent:
- Automatically converting non-return contributions into investments.
- Retroactively changing an agreement or formula without proper consent and a versioned amendment.
- Guaranteed-return language where the return is contingent or variable.
- Using projected revenue, pledges, gross sales or unrealised valuation as cash available for distribution.
- Distributing restricted grant funds or funds needed for operating reserves as partner returns.
- Paying a return where eligibility, sanctions, tax, liquidity, dispute or legal checks fail.

## 6. Autonomous Return on Contribution Calculator (AROCC)

AROCC is a deterministic calculation and statement engine. It consumes verified ACC records, signed AROC agreements and reconciled accounting data. It must not derive contract terms from free text or use an LLM as the calculation authority.

### 6.1 Formula families

**A. No financial return**

financial_return_due = 0

Track non-financial benefits separately as deliverables with status, evidence and expiry. Never add a notional recognition value to cash ROI.

**B. Repayment**

repayment_due = contractually_due_principal + other_lawful_contractual_amounts - repayments_already_settled

The contract and jurisdiction determine timing, lawful charges, grace periods, priority and default treatment. No interest or fixed uplift should be assumed.

**C. Revenue participation**

eligible_net_receipts = collected_eligible_revenue - refunds_and_chargebacks - indirect_tax_collected - agreed_provider_fees - contractually_excluded_pass_throughs

partner_accrual = eligible_net_receipts × contracted_share_rate

payable_now = min(partner_accrual_after_prior_settlements, remaining_contract_cap, amount_passing_reserve_and_compliance_controls)

The agreement must define revenue scope, channels, territories, deductions, FX source/time, cap, term, refunds after payout and reporting/audit rights.

**D. Profit participation**

distributable_profit = realised_revenue - recognised_costs - taxes - approved_reserves - applicable_prior_period_losses

partner_profit_allocation = distributable_profit × agreed_profit_allocation_percentage

Only approved accounting close data may be used. The contract must define accounting policies, cost allocation, reserves, losses, related-party expenses, tax, audit and distribution dates. AROCC must not calculate profit as a percentage of gross sales.

**E. Realised ROI reporting**

realised_ROI_percent = (cumulative_settled_returns - recognised_cash_contribution_basis) / recognised_cash_contribution_basis × 100

Only display this where denominator and return classification make the metric meaningful. Show numerator, denominator, dates, currency, fees, taxes and method. For in-kind or mixed contributions, report cash ROI separately and provide a clearly labelled non-cash value/benefit statement; do not force unlike units into one percentage.

For irregular dated cash flows, an annualised IRR/XIRR may be shown only with the complete dated cash-flow series, method, period, fees and a clear realised/unrealised label. Do not annualise partial results as a promised future rate.

### 6.2 AROCC workflow

1. Select the signed agreement and formula version.
2. Load only posted ACC contribution records and approved ledger close data.
3. Reconcile source transactions and confirm data completeness.
4. Compute entitlement, cap, term, prior settlements, taxes/withholding and FX using versioned deterministic code.
5. Run duplicate, eligibility, reserve, liquidity, jurisdiction, sanctions/AML, dispute and contract-condition checks.
6. Generate a calculation snapshot with inputs, formula trace, outputs and exceptions.
7. Auto-release only within an explicitly approved low-risk policy and tested control limits; route high-value, changed, unusual or disputed cases for independent dual approval.
8. Submit authorised payout instruction through approved payment rails.
9. Confirm final settlement, record fees and transaction references, and reconcile.
10. Publish contributor statement and append-only audit events.

### 6.3 Required calculation statement

Every run must state: partner and agreement ID; package/version; contribution IDs and recognised basis; period; currency; source ledger close; formula/policy version; gross eligible base; deductions; rate/share; cap/term remaining; prior accruals and settlements; taxes/withholding; calculated amount; amount held; amount paid; payout status/reference; realised ROI method where applicable; exceptions; approvals; and generated timestamp.

## 7. End-to-end lifecycle and system boundaries

Discover package → accept terms → partner onboarding → contribute → ACC validate/value/reconcile → agreement eligibility → AROC classify entitlement → AROCC calculate → compliance/approval gates → payout or benefit fulfilment → statement/audit/dispute.

Core bounded contexts:
- **CP Catalogue:** package versions, publishing, eligibility and terms.
- **Partner Registry:** identity, beneficial ownership, due diligence, tax and verified payout destination.
- **ACC Ledger:** contribution evidence, valuation, restrictions, reconciliation and receipts.
- **AROC Policy:** agreement classification, entitlement rules, milestones, caps and lifecycle.
- **AROCC Engine:** deterministic calculation, statements, exceptions and calculation history.
- **Finance Ledger:** double-entry accounting, fund restrictions, close, reserves and reconciliation.
- **Payout Orchestrator:** licensed provider integration, idempotency, approval, settlement and failure handling.
- **Compliance & Governance:** jurisdiction rules, screening, tax, Sharia review where applicable, conflicts, dual control and audit.
- **Partner Portal:** packages, contribution history, benefits, entitlements, statements, payout destination and disputes.
- **MAC integration:** provider-independent configuration and secret references; no secrets or private keys in source, documentation or logs.

## 8. Safety, legal, accounting and Sharia controls

- Country availability must be explicitly configured. Global website access does not authorise global solicitation, custody, investment intermediation or payouts.
- Before enabling repayment, revenue-share, profit-share, equity or security packages, obtain jurisdiction-specific legal, tax, accounting and regulatory review of the entity, offer, solicitation, contracts, custody, payment flow and partner eligibility.
- Use licensed payment institutions, banks or authorised crypto-asset service providers where required. Do not hold partner private keys or present a wallet address as proof of identity or ownership.
- Wallet changes require ownership verification, cooldown/out-of-band confirmation and audit. Validate network, asset and destination before payout.
- Segregate restricted grants, operating funds, partner liabilities and available distributable funds.
- Enforce double-entry accounting, idempotency, reconciliation, append-only audit events, least privilege and dual control.
- A Sharia-compliant label requires qualified review of the actual transaction, contract, use of funds, profit/loss allocation, guarantees, default and exit terms. Do not promise fixed profit under a profit-sharing label.
- AI may assist classification suggestions and anomaly triage but must not make final legal classifications, invent valuations, alter formulas or independently approve treasury releases.
- Protect member data: partner systems must not expose member profiles, match preferences, Wali/family data, identity evidence, safety reports or private messages. Payment must never buy matchmaking or safeguarding privileges.

## 9. Implementation workstreams and acceptance gates

| Workstream | Deliverables | Acceptance evidence |
|---|---|---|
| CP-01 Catalogue | Versioned package schema, package families, eligibility and publishing controls | Schema tests; invalid package states blocked; country gating verified |
| ACC-01 Intake | Monetary and non-monetary contribution workflows | Evidence required; pledge/settled distinction; receipt lifecycle tests |
| ACC-02 Valuation | Valuation policy, evidence and review queue | Reproducible valuation trace; unsupported values held |
| ACC-03 Ledger | Append-only contribution ledger and reconciliation | Duplicate/reversal tests; restricted/in-kind balances reconcile |
| AROC-01 Agreements | Signed terms, classification, entitlements and versioning | No-return package cannot generate monetary entitlement |
| AROC-02 Policy | Eligibility, caps, term, milestones, disputes and expiry | Contract changes versioned; jurisdiction/eligibility blocks tested |
| AROCC-01 Engine | Deterministic formula engine and snapshots | Golden test vectors; rounding, FX, cap and refund tests |
| AROCC-02 Statements | Partner statements, audit and exports | Every number traceable to inputs and formula version |
| PAY-01 Orchestration | Provider adapters, idempotency and settlement handling | Sandbox tests; replay/double-payment prevention; failure recovery |
| GOV-01 Controls | Compliance, tax, reserves, dual approval and audit | Negative tests prove unsafe release is blocked |
| UX-01 Portal | Partner and admin interfaces with accessibility/localisation | Role, tenant and data isolation tests |
| OPS-01 Operations | Monitoring, alerts, reconciliation, backup and incident runbooks | Operational drills and recovery evidence |

### Release gates

1. **Research/design:** requirements, package taxonomy, data model, threat model and jurisdiction matrix reviewed.
2. **Internal demo:** synthetic data only; no real funds, live wallet or real partner commitments.
3. **Sandbox:** provider test credentials, test assets and simulated ledger; no production value.
4. **Limited pilot:** only approved non-return packages and legally cleared payment collection; reconciled accounting and operational support.
5. **Return-bearing pilot:** only after entity/instrument/jurisdiction approval, signed agreements, partner eligibility, tested calculation and payment controls, accounting close, tax and dispute procedures.
6. **Production:** independent security review, financial control sign-off, operational monitoring, recovery drills and explicit go-live approval.

No component is considered implemented or operational merely because this specification exists. Record code, tests, deployment and real-world acceptance separately in the implementation register.

## 10. Migration from earlier monetization architecture

- Retain Round665 research findings, funding leads, market observations, jurisdiction screening and trust constraints as evidence.
- Reclassify former support packages into the CP catalogue.
- Move contribution intake and valuation into ACC.
- Move return classification and agreement obligations into AROC.
- Move ROI, repayment, revenue and profit calculation into AROCC.
- Keep CRM, due diligence, agreements, ledger, payouts, compliance and reporting as shared services rather than competing top-level product concepts.
- Keep non-return contributions separate from return-bearing instruments in UI, accounting and reporting.
- Reconcile previously proposed non-return support packages and investment/financing instruments against the new taxonomy; do not assume the previous list remains approved or publicly available.

## 11. Open decisions and evidence gaps

- AMMB legal entity/entities and which entity receives, holds, contracts and distributes each contribution type.
- Initial launch countries and contributor/partner residency rules.
- Package families enabled in each jurisdiction and for which partner types.
- Whether AMMB initially offers only non-return contributions or pursues any repayable/revenue/profit/equity instrument.
- Approved currencies, payment providers, bank accounts, digital assets and authorised payout partners.
- Valuation standards for in-kind contributions and treatment of volunteer/pro bono services.
- Accounting framework, restricted-fund controls, tax and withholding obligations.
- Contract templates, dispute forum, refund/chargeback treatment and partner reporting rights.
- Whether any Sharia-compliant instrument is pursued and the qualified review/governance process.
- Approval thresholds, dual-control roles, liquidity reserves and payout limits.
- Data retention, privacy notices, cross-border transfers and partner portal access model.

## 12. Source and traceability

Primary project research baseline:
- [AMMB global monetization market, funding and jurisdiction research — 28 December 2026](./AMMB_GLOBAL_MONETIZATION_MARKET_FUNDING_JURISDICTION_RESEARCH_2026-12-28.md)
- [AMMB global monetization, partner support and ROI architecture — 28 December 2026](./AMMB_GLOBAL_MONETIZATION_PARTNER_SUPPORT_AND_ROI_ARCHITECTURE_2026-12-28.md)

This revision is a product and system design decision derived from the above research and the four-part proposal. It does not convert the research into legal clearance, an investment offer, a financial forecast or evidence of deployed capability.
