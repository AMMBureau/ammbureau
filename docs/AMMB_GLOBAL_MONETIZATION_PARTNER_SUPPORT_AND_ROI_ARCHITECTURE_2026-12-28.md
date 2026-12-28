# AMMB global monetization, partner support and automated ROI architecture
**Research baseline:** 28 December 2026  
**Status:** Initial global strategy and architecture proposal — NOT a completed country-by-country legal opinion, investment offer, financial forecast or operational payment capability.

## Executive decision

AMMB should use a multi-lane monetization and capital strategy, not one blended “support package” that mixes donations, sponsorships and investments.

Every contribution must be classified before acceptance:

1. Donation / unrestricted or restricted grant — no financial return promised.
2. Sponsorship / commercial partnership — defined non-financial marketing or service deliverables; no automatic ROI.
3. In-kind support — goods, services, credits or infrastructure; no financial ROI unless separately contracted as an investment.
4. Recoverable grant / repayable support — repayment terms, trigger, priority and insolvency treatment explicitly documented; jurisdictional review required.
5. Investment / financing — a separate regulated or potentially regulated product, with an approved instrument, risk disclosures, investor eligibility, financial reporting and legally permitted return calculation/distribution.

Never describe a donation or sponsorship as an investment; never promise guaranteed ROI from an uncertain business; never issue a token or wallet payout merely because a partner has supplied a wallet address. Legal classification follows substance, not the label.

## 1. Whole-ecosystem revenue model

| Revenue stream | Payer / value exchange | Proposed treatment |
|---|---|---|
| Individual membership | Members pay for optional enhanced convenience and tools | Freemium/paid tiers; no charge for core safety, reporting, consent, privacy or account rights |
| Chapters and institutions | Mosques, community organisations, bureaus and approved institutions pay for administration tools | Per-chapter / per-seat SaaS, annual institutional plans, volume bands |
| Professional services directory | Approved counsellors, event organisers and vetted providers pay for business tools or qualified leads | Transparent listing/subscription or disclosed commission; no privileged access to member data |
| Events and education | Attendees or institutions pay for events, courses and workshops | Ticketing, institutional licensing, sponsored free places |
| Developer Platform | Developers and businesses pay for API usage, premium integration capabilities and enterprise support | Free sandbox tier plus metered/contracted production tiers; rate limits and data-use controls |
| WooCommerce / WordPress | Merchants and institutions pay for optional premium integrations and support | Free core connector where strategically useful; paid advanced features/support |
| Enterprise / white-label | Institutions license branded or managed deployments | Setup, subscription, support and usage-based fees |
| Ethical advertising / sponsorship | Brands fund clearly disclosed campaigns | Strict category, placement, consent and brand-safety controls; no sale or targeting using sensitive member/match data |
| Donations and grants | Individuals, foundations, institutions and public-interest funders support mission work | Restricted/unrestricted ledger and grant reporting; no investment return |
| Investment / financing | Eligible capital partners fund defined business growth | Separate legal entity/instrument and investor accounting; no commingling with donations |

### Product and trust boundaries

- Never sell, rent or disclose member profiles, match preferences, Wali/family information, identity evidence, safety reports, private messages or other sensitive member data.
- Do not let payment buy moderation immunity, verification status, preferential safety handling, hidden ranking boosts or access to private member information.
- Keep essential trust/safety functions, privacy rights and abuse reporting available irrespective of membership tier.
- Keep sponsored content clearly identified and separate from match recommendations.
- Apply country-specific pricing, payment methods, taxes, refunds, consumer rules and language/localisation.

## 2. Partner Support Packages

Create a Support & Partnerships programme with separate package families. Package amounts should be configurable by market, funding need and partner capacity; do not publish arbitrary global prices before unit economics and willingness-to-pay research.

### A. Non-return support packages

| Package family | Who it is for | What AMMB can provide | Financial return |
|---|---|---|---|
| Community Supporter | Individuals and diaspora supporters | Acknowledgement if desired, impact updates, supporter briefings | None |
| Founding Patron | Individuals or family philanthropies | Optional recognition, periodic impact briefings, invitation to public events | None |
| Programme Sponsor | Companies and institutions | Defined event/programme branding, campaign acknowledgement, impact report, agreed visibility | No ROI; contractual sponsorship deliverables only |
| Strategic Ecosystem Partner | Mosques, NGOs, universities, service organisations | Co-designed programmes, integration collaboration, training, referral pathways under consent controls | No automatic financial return |
| Institutional / Foundation Grant | Foundations, public-interest bodies, development agencies | Milestones, restricted budget, evidence-based outcome reports, proportionate audit rights | Grant terms; ordinarily no commercial ROI |
| In-kind / Technology Partner | Cloud, identity, security, payment and professional-services providers | Acknowledgement and agreed technical collaboration | No ROI unless a separate investment agreement exists |

### B. Investment / financing packages (separate offer and onboarding)

| Instrument family | Potential partner | Return model | Key caveat |
|---|---|---|---|
| Equity | Qualified angel / venture investor | Share ownership and lawful dividends or exit proceeds | Dilution, governance, securities offering and shareholder rights |
| Revenue participation | Strategic or private capital partner | Contractual percentage of defined eligible revenue until a cap or end date | Can be regulated as an investment; must not be marketed as guaranteed |
| Profit-sharing partnership | Eligible partner under a properly structured Mudaraba/Musharaka or equivalent | Share of actual realised profit under agreed terms | Not a fixed coupon; losses and management duties must follow the chosen legal and Sharia structure |
| Loan / debt | Eligible lender | Repayment of principal and any lawful agreed return | Interest/usury and local lending rules; do not present as Sharia-compliant by default |
| Recoverable grant | Foundation or impact fund | Repayment only on explicitly defined conditions / available cash | Legal and accounting treatment varies; must not disguise an investment |

Recommended default: raise early mission funding through donations, grants, in-kind contributions and non-financial sponsorships. Only offer ROI-bearing instruments after the operating entity, financial model, jurisdiction, legal classification, disclosures and regulated intermediaries are settled.

## 3. ROI: definitions and calculation policy

ROI is not one universal number. Each contract must specify the return basis and cash-flow definition.

### Basic realised ROI

ROI percentage = (Cumulative cash/value returned to partner - Capital actually contributed) / Capital actually contributed × 100.

Show this alongside underlying amounts and dates. It is not a forecast and does not replace an annualised cash-flow metric.

### Annualised return

For irregular contributions and distributions, calculate an investor-level IRR/XIRR from dated cash flows. Show method, dates, currency, fees and whether the result is realised or unrealised. Do not annualise a partial period in a way that implies a guaranteed future rate.

### Revenue-share calculation

For a revenue-participation contract:

Eligible Net Receipts = collected eligible revenue - refunds/chargebacks - indirect taxes collected for authorities - payment/provider fees - contractually excluded pass-through amounts.

Partner Accrual = Eligible Net Receipts × contracted revenue-share rate.

The agreement must define eligible products, countries, channels, deductions, cap, term, payment cadence, currency conversion source/time, treatment of refunds after payout and reporting/audit rights. Revenue share is not profit share.

### Profit-share calculation

Distributable Profit = realised revenue - recognised operating costs - taxes - approved reserves - prior-period losses (where contractually applicable).

Partner Profit Allocation = Distributable Profit × partner's agreed profit allocation percentage.

The definition of revenue, costs, reserves, accounting policy, loss carry-forward, related-party expenses, tax, audit and distribution dates must be contractual. Never calculate an investor payment from gross sales alone and call it profit.

### Mudaraba / Musharaka considerations

If AMMB elects to offer Sharia-structured financing, commission qualified Sharia and local legal review of the actual entity, contract, use of funds, profit calculation, loss allocation, management duties, guarantees, default, security and exit rights. Do not promise a fixed monetary return as “profit share”. A Mudaraba or Musharaka label alone does not establish Sharia compliance.

## 4. Automated calculation and payment to partner wallets

Yes, the intended product can autonomously calculate eligible amounts and initiate payments to each partner's nominated wallet. The safe design is an automated accounting and payment-orchestration system with policy gates—not an unconstrained smart contract or an AI deciding to send money.

### Proposed workflow

1. Partner onboarding: legal identity, beneficial ownership, entity/individual classification, jurisdiction, tax forms, sanctions/AML checks as applicable, investor eligibility where relevant.
2. Contract registration: instrument type, signed contract hash, contribution amount/currency, funding dates, allocation formula, eligible revenue/profit, cap, term, payment schedule, tax/withholding, dispute and exit rules.
3. Wallet verification: partner nominates a supported wallet; prove control using signed challenge or provider-grade verification; verify chain/network, token/asset, address format and ownership evidence. Apply change cooldown and out-of-band confirmation.
4. Contribution reconciliation: confirm funds actually settled and cleared with payment-provider/bank/chain evidence; never calculate from a pledge or pending transfer.
5. Financial close: import provider-verified transactions; reconcile bank, payment processor, marketplace, subscription and on-chain ledgers; apply refunds, chargebacks, tax and approved cost allocations.
6. Calculation engine: deterministic, versioned rules compute each partner's accrued entitlement and realised ROI. Store input snapshots, formula version, contract version, calculation run and exception report.
7. Controls: sanctions/AML and jurisdiction checks, withholding/tax calculation, reserve sufficiency, liquidity check, contract cap/term validation, duplicate-payment prevention and exception holds.
8. Approval policy: routine low-risk payments may be auto-released only after legal, accounting, compliance and risk controls are approved and tested. Large, changed, unusual or disputed payments require independent dual approval.
9. Payout orchestration: initiate fiat payout through a licensed payment provider or crypto payout through an appropriately authorised provider/CASP where required. For non-custodial wallet payments, the partner controls the destination keys; AMMB should not hold partner private keys.
10. Settlement and reconciliation: verify provider/chain finality, record transaction reference, fees, FX, status, failure/retry, returned funds and final balance.
11. Partner statement: publish contribution history, calculation inputs, accruals, deductions, paid amounts, wallet/network, transaction references, realised ROI and clearly labelled unrealised projections.
12. Audit and dispute: append-only event trail, role separation, downloadable statements, correction entries rather than silent edits, dispute window and independent review.

Automate arithmetic and routine payment workflow, not legal judgement. The system must stop and queue a payment if partner eligibility, jurisdiction, sanctions status, contract, wallet ownership, tax treatment, calculation inputs, liquidity or regulatory permissions are uncertain.

### Wallet / asset policy

- Start with fiat bank settlement through a regulated provider where possible.
- Add stablecoin or other crypto payouts only after jurisdiction-by-jurisdiction analysis, authorised provider selection, transfer tracing, AML/sanctions screening, wallet-risk checks and custody boundaries.
- Specify chain, token contract/mint, decimals, network, fee payer, FX source, minimum payout and failed-transfer treatment in the agreement.
- Do not pay ROI in an AMMB utility token or promise token appreciation. Token payouts can introduce additional securities, crypto-asset, market-abuse, custody and promotion risks.
- Do not store seed phrases or private keys in AMMB/MAC. Use an appropriately authorised third-party provider or a separately reviewed institutional signing architecture.

## 5. Regulatory and legal research baseline

This is a cross-border risk map, not a legal opinion.

### European Union

- MiCA regulates specified crypto-asset services, including custody, execution and transfer services. If AMMB itself provides a regulated crypto-asset service professionally, authorisation and operational obligations may apply. Outsourcing to a provider does not remove the need to understand AMMB's actual role and responsibilities.
- The EU crowdfunding regulation creates an authorisation framework for qualifying investment- and lending-based crowdfunding services. A partner return product must be classified before AMMB operates or markets it.
- Separately assess securities, payments/e-money, AML/CFT, consumer protection, GDPR, tax and national company law.

Primary sources:
- MiCA Regulation (EU) 2023/1114: https://eur-lex.europa.eu/eli/reg/2023/1114/oj/eng
- EU Crowdfunding Regulation (EU) 2020/1503: https://eur-lex.europa.eu/eli/reg/2020/1503/oj/eng
- ESMA MiCA Article 75 (custody): https://www.esma.europa.eu/publications-and-data/interactive-single-rulebook/mica/article-75-providing-custody-and
- ESMA MiCA Article 82 (transfer services): https://www.esma.europa.eu/publications-and-data/interactive-single-rulebook/mica/article-82-providing-transfer-services

### United Kingdom

The FCA states that cryptoasset promotions must be fair, clear and not misleading and that firms must consider whether crypto-related arrangements constitute regulated activities, collective investment schemes or other controlled investments. Its guidance discusses the need for objective evidence supporting promoted returns and warns against presenting rates as guaranteed.

Primary source:
- FCA FG23/3, Finalised non-handbook guidance on Cryptoasset Financial Promotions (November 2023): https://www.fca.org.uk/publication/finalised-guidance/fg23-3.pdf

### United States

Investment contracts can fall within securities law based on economic substance. In SEC v. Edwards, the US Supreme Court held that a fixed rate of return does not, by itself, take an investment scheme outside the investment-contract analysis.

Primary source:
- SEC v. Edwards, 540 U.S. 389 (2004): https://tile.loc.gov/storage-services/service/ll/usrep/usrep540/usrep540389/usrep540389.pdf

### Global coverage still required before launch

Prepare jurisdiction dossiers for each country where AMMB solicits, accepts, manages or pays partner capital. At minimum include:
- Corporate fundraising capacity and permitted instruments.
- Securities / investment-contract / collective-investment rules and offering exemptions.
- Crowdfunding and financial-promotion restrictions.
- Payment services, money transmission, e-money and crypto-asset licensing.
- AML/CFT, sanctions, beneficial ownership and transfer-tracing rules.
- Foreign-exchange controls, cross-border remittance and capital controls.
- Tax, withholding, VAT/GST, transfer pricing and investor reporting.
- Consumer, data protection, privacy, cybersecurity and record retention.
- Sharia governance and local enforceability, if an Islamic finance structure is used.
- Local partner, agent, solicitation and marketing restrictions.

Do not claim global availability merely because a wallet transfer is technically possible.

## 6. Proposed AMMB architecture

Create a first-class Finance, Monetization & Partnerships (FMP) capability integrated with, but not conflated with, MAC/MAD.

Suggested bounded modules:

- FMP-CRM: partner pipeline, due diligence and relationship records.
- FMP-PACKAGES: support package catalogue, eligibility and non-financial benefits.
- FMP-AGREEMENTS: versioned contracts, instrument classification, signed evidence and obligations.
- FMP-FUNDING: pledges, grants, contributions, in-kind support and settlement reconciliation.
- FMP-REVENUE: revenue catalogue, pricing, subscriptions, commissions and product-level reporting.
- FMP-LEDGER: double-entry accounting, allocations, reserves, accruals and reconciliations.
- FMP-ROI: deterministic contract-specific return calculation, ROI/IRR statements and caps.
- FMP-PAYOUTS: fiat/crypto provider adapters, allowlisted wallet destinations, idempotency, retry and settlement verification.
- FMP-COMPLIANCE: jurisdiction, KYC/KYB, AML/sanctions, investor eligibility, tax and approval gates.
- FMP-REPORTING: partner dashboards, grant reports, investor statements and audit exports.
- FMP-GOVERNANCE: approvals, segregation of duties, policy versions, disputes and audit.

### MAC boundary

MAC should hold provider integration configuration and secret references, not business entitlements or investor accounting. FMP owns partner agreements, ledger and payout instructions. MAC supplies write-only secret provisioning, provider credentials and environment synchronization. Private keys and seed phrases must never be exposed to FMP users, source code, logs or documentation.

## 7. Data model and integrity requirements

Core records:
- Partner, PartnerEntity, BeneficialOwner, JurisdictionAssessment.
- SupportPackage, PackageBenefit, SponsorshipDeliverable.
- FundingAgreement, AgreementVersion, Contribution, InKindContribution.
- RevenueEvent, ExpenseAllocation, TaxWithholding, ReserveMovement.
- LedgerAccount, JournalEntry, JournalLine, ReconciliationBatch.
- ReturnPolicy, AllocationRun, PartnerAccrual, ROIStatement.
- WalletDestination, WalletVerification, PayoutInstruction, PayoutAttempt, SettlementProof.
- ComplianceCheck, Approval, Dispute, AuditEvent.

Every financial journal must balance. Never overwrite historical calculations: issue a correction/reversal entry and rerun with a new version. Use idempotency keys and unique settlement references to prevent duplicate payments. Maintain tenant and role boundaries, encryption, retention policies and append-only audit evidence.

## 8. Illustrative calculation (not an AMMB offer)

Suppose a contract defines a 5% share of eligible net receipts, and reconciled eligible net receipts for a period are 20,000 currency units:

- Partner accrual: 20,000 × 5% = 1,000.
- If the agreement has a remaining return cap of 700, the payable/accruable amount is limited to 700.
- If withholding tax or provider fees apply, show them as separately itemised deductions under the contract and applicable law.
- The partner's realised ROI is calculated from actual dated contributions and actual settled distributions, not from this one period's accrual alone.

No actual AMMB contribution amount, share rate, cap, return, currency or forecast has been approved. The numbers above are solely to demonstrate the calculation.

## 9. Rollout and acceptance gates

| Phase | Deliverable | Gate |
|---|---|---|
| 0 — Research | Market sizing, willingness-to-pay, competitor pricing, partner archetypes, unit economics and country legal matrix | Evidence reviewed; assumptions and unknowns explicit |
| 1 — Non-return funding | Donations, grants, in-kind contributions, sponsorship contracts and restricted-fund accounting | Legal entity, tax treatment, PSP, refunds and grant controls validated |
| 2 — Revenue engine | Membership, chapter SaaS, enterprise, events, developer and commerce pricing | Product delivered, usage metering, provider reconciliation and customer support tested |
| 3 — Investment readiness | Entity/instrument design, legal opinions, financial model, investor disclosures and partner onboarding | Qualified counsel and any required regulator/provider permissions confirmed |
| 4 — ROI calculation | Double-entry ledger, calculation engine, partner statements, independent reconciliation | Reproducible calculations and audited test fixtures |
| 5 — Wallet payout pilot | Fiat first; then authorised crypto payout provider where permitted | KYB/KYC, sanctions, wallet verification, dual controls, payout limits, recovery and audit tests pass |
| 6 — Scale | Multi-country packages, currencies, tax, investor reporting and provider adapters | Country-by-country go-live approval and ongoing monitoring |

## 10. Research work still required

The present research establishes strategic separation and initial regulatory guardrails. It is not yet the deepest holistic global research requested. Outstanding work includes:
1. Country-by-country legal and tax analysis for AMMB's target launch markets across Africa, Europe, the Gulf, North America and diaspora markets.
2. Comparable pricing and unit economics for marriage platforms, community SaaS, marketplace, events, API and white-label products.
3. Global partner/funder landscape: foundations, development agencies, Islamic finance institutions, CSR sponsors, diaspora philanthropies, strategic technology partners and impact investors.
4. Scenario-based 3–5 year financial model, cash runway, contribution margin, CAC/LTV, break-even, reserve and stress tests.
5. Jurisdiction and instrument matrix for donations, grants, sponsorship, recoverable grants, revenue participation, equity, debt and Mudaraba/Musharaka.
6. Payment-provider and wallet-provider due diligence, including fees, supported countries/assets, licensing, safeguarding, payout controls and insolvency treatment.
7. Independent accounting, tax, securities, payments/crypto and Sharia review before any ROI offer is published.

## Final status

- Global ecosystem research exists, but a completed monetization and partner ROI study did not exist in the previous project record.
- This document establishes the initial strategic architecture and research backlog.
- No investor product, ROI rate, support package price, wallet payout or regulated service is approved or operational.
- No partner funds should be accepted on a promise of financial return until the instrument, entity, jurisdictions, disclosures, providers and controls are cleared.
- Production remains NO-GO for automated ROI wallet payouts until all legal, accounting, compliance, security and operational gates pass.
