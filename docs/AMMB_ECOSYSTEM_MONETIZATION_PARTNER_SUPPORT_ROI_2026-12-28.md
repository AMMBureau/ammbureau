# AMMB ecosystem monetization, partner support and ROI architecture

**Status:** Initial global desk research and proposed architecture; not a completed jurisdiction-by-jurisdiction legal, tax, market-sizing or financial-feasibility study.  
**Date:** 28 December 2026  
**Repository baseline:** `main` at `cac88fedd9c759d5881f75ca669867565abfe1a4`.

## Executive decision

AMMB should use a diversified, value-aligned ecosystem monetization model and a separately governed partner-finance programme. Do not treat every contribution as an investment. Classify each inflow before accepting it:

1. Donation / grant: restricted or unrestricted mission funding; no financial return promised.
2. Sponsorship: payment for defined visibility, event, programme or other deliverables; not an investment.
3. Strategic programme support: milestone-based funding with reporting, governance and agreed non-financial benefits; any repayment or return feature requires separate legal classification.
4. Commercial investment / revenue participation / debt: capital with a financial return or repayment expectation; only offered through a legally approved structure, appropriate entity and authorised intermediaries where required.

No fixed or guaranteed ROI is proposed. Returns depend on the signed agreement, realised and attributable cash receipts, eligible costs, reserves, losses and applicable law. A dashboard estimate is not a promise or a debt owed until the contract and finance ledger establish it.

## 1. Ecosystem monetization portfolio

Use a hybrid model, staged by product readiness and user value. Do not rely on one revenue source.

| Ecosystem | Candidate revenue streams | Guardrails |
|---|---|---|
| Member services | Optional premium convenience, profile tools and member support | Keep safety, privacy, consent, appeals and fair core access outside pay-to-win. Never sell member data or preferential match outcomes. |
| Chapters and organisations | Chapter/organisation SaaS, admin seats, events and service licences | Transparent per-organisation pricing; role and tenant isolation. |
| Verification and trust | Cost-reflective optional verification services | No pay-to-pass, no sale of trust badges, clear limitations and appeal path. |
| Events and programmes | Tickets, training, institutional programme contracts and sponsorship | Clear sponsor disclosures; separate restricted programme budgets. |
| Developer Platform | Tiered API usage, enterprise support, certification and marketplace fees | Free developer entry/sandbox; publish quotas, service levels and revenue-share terms. |
| WooCommerce / commerce | Merchant subscriptions, integration fees and disclosed marketplace commissions | Consent, refunds, tax, chargebacks, merchant-of-record and payout responsibilities explicit. |
| Enterprise / institutions | White-label, implementation, support, analytics and service contracts | Only aggregate/non-identifying analytics; never monetise sensitive member records. |
| Marketing and growth | Clearly labelled campaigns and sponsorship inventory | No targeting or audience exports based on religion, marital status, preferences, private messages or other sensitive member data. |
| Community / mission | Donations, grants and restricted funding | Grant restrictions, spend evidence, outcome reports and no implied financial return. |

### Pricing method

Do not invent public price points before cost and willingness-to-pay research. For each offer, calculate:
- direct delivery cost and support burden;
- payment, FX, tax and refund costs;
- gross margin and contribution margin;
- comparable market alternatives by target geography;
- affordability and access impacts;
- conversion, retention, churn and customer lifetime value;
- fraud, dispute and compliance costs.

Use country-aware price books, currency display and tax treatment. Run controlled pilots and publish the terms before charging. Keep free/basic pathways meaningful and non-discriminatory.

## 2. Partner support packages

Offer packages as contract types and benefits, not merely escalating amounts. Set contribution bands only after budget, programme cost and market validation.

| Package archetype | Funding nature | Example benefits | Financial return |
|---|---|---|---|
| Community Ally | Donation or grant | Acknowledgement (if desired), impact report, restricted-programme reporting | None |
| Programme Sponsor | Sponsorship | Named programme/event association, approved logo placement, campaign report, agreed deliverables | No investment ROI; commercial deliverables only |
| Chapter / Regional Enabler | Restricted programme support | Milestone reports, chapter launch outcomes, training and service delivery reports | No ROI unless separately structured and legally reviewed |
| Ecosystem Partner | Strategic commercial partnership | Co-marketing, integration access, developer support, joint go-to-market, agreed service credits | Contractual service/revenue share only if separately defined and reviewed |
| Capital Partner | Investment, debt or revenue participation | Due diligence access, financial reporting, agreed governance and information rights | Contractual return only under approved legal structure; capital at risk |

Each package agreement must identify legal entities, jurisdictions, currency, funding amount, permitted use, deliverables, dates, reporting, IP and brand rights, conflicts, termination, refunds, dispute resolution, data boundaries, tax handling, audit rights, and whether any principal repayment or financial return exists. Sponsorship benefits must not be described as ROI.

## 3. ROI and revenue-share calculation

### Separate principal, revenue and profit

Maintain separate ledger accounts for:
- partner contributions received;
- restricted/unrestricted programme balances;
- capital principal outstanding;
- principal repayments;
- gross cash revenue by product/project;
- refunds, chargebacks and taxes;
- payment processing, FX and other direct costs;
- approved attributable operating costs;
- reserves and retained cash;
- distributable cash;
- partner profit/revenue-share accruals;
- approved, pending and completed payouts.

Never calculate a return from gross sales alone, total platform revenue unrelated to the funded project, unrealised token prices, accrued invoices not collected, or funds restricted for another purpose.

### Proposed revenue-participation formula

For partner (p), project (j), period (t):

`EligibleCash_{j,t} = CollectedRevenue_{j,t} - Refunds_{j,t} - Chargebacks_{j,t} - Taxes_{j,t} - PaymentAndFXCosts_{j,t} - DirectCosts_{j,t} - ApprovedAttributableCosts_{j,t} - RequiredReserves_{j,t}`

`DistributableCash_{j,t} = max(0, EligibleCash_{j,t})`

`PartnerShare_{p,j,t} = min(DistributableCash_{j,t} × ContractShare_{p,j}, RemainingContractCap_{p,j})`

Then apply any contractually agreed waterfall, priority, loss carry-forward, minimum payout threshold, distribution date, reserve release and pro-rata allocation among partners. If there are multiple partners, total allocated shares must never exceed the distributable pool.

### ROI reporting

Show distinct metrics, never one ambiguous "ROI" number:
- cash distributions received to date;
- principal returned to date;
- outstanding principal;
- cumulative profit distributions;
- realised cash-on-cash return;
- annualised return only when dates and cash flows support a valid calculation;
- remaining contractual cap / term;
- unrealised forecast, clearly labelled as a scenario, not an entitlement.

For a simple fully funded contribution where profit distributions are the return:
`Cash-on-cash profit return (%) = cumulative profit distributions / contributed capital × 100`

Where principal has been repaid, report principal repayment separately. If a conventional total ROI is shown, use:
`ROI (%) = (profit distributions + principal returned - contributed capital) / contributed capital × 100`
and explain the contract's treatment of losses and timing. For multiple dated contributions and payouts, use a cash-flow method such as XIRR/IRR only with transparent assumptions and actual dates.

### Illustrative calculation — not an offer or forecast

Assume a funded project collects €20,000 in a period; refunds/chargebacks/tax/payment costs are €2,000; direct and approved attributable costs are €4,000; reserve is €1,000. Eligible distributable cash is €13,000. If the contract allocates 30% to a partner, the period allocation is €3,900, subject to any caps, loss carry-forward, minimum threshold and legal conditions. On a €100,000 contribution, that is a 3.9% period profit distribution relative to contributed capital; it is not an annual yield, guaranteed return, or principal repayment.

Negative or zero distributable cash means no profit-share payout for that period. Do not borrow from another partner's restricted funds to make a payout.

## 4. Autonomous calculation and wallet payout design

The system can autonomously calculate, reconcile, accrue and prepare payouts. Actual money movement must occur only after the agreement, legal, compliance, cash and reconciliation gates pass. "Automatic" must not mean unchecked.

### Required services and data model

1. **Partner Registry:** legal identity, beneficial owners, jurisdiction, risk status, tax residency, KYC/KYB evidence references, sanctions screening status and authorised representatives.
2. **Support Package Catalogue:** package classification, eligibility, benefits, contribution bands, restrictions and approved contract templates.
3. **Agreement Registry:** immutable signed terms, project/cost-centre attribution, contribution amount/currency, share, waterfall, cap, term, payment cadence, loss rules, wallet and change history.
4. **Funding Ledger:** double-entry, append-only record of receipt, source, currency, fees, FX, restrictions, settlement and reconciliation.
5. **Project Finance / Cost Attribution:** approved budgets, project revenue mappings, invoices, direct/indirect cost allocation policy, reserves and evidence.
6. **ROI Calculation Engine:** deterministic versioned formula; period close; no mutable historical results; reproducible calculations and scenario/actual separation.
7. **Distribution Ledger:** payable accrual, approval state, withholding/tax, payout threshold, disputes, reversals and reconciliation.
8. **Wallet Registry:** verified beneficiary identity, wallet/network/asset, signed wallet-control proof or provider verification, address screening, change cooling-off, allow-list and revocation.
9. **Payout Orchestrator:** regulated payment/crypto provider adapter, idempotency key, risk checks, rate/velocity limits, transaction simulation, maker-checker approval, signed execution, webhook confirmation and reconciliation.
10. **Partner Portal:** contract, contributions, restricted-use progress, statements, ROI calculation detail, tax documents, payout history and dispute channel.
11. **Audit and Reporting:** append-only event trail, source evidence, calculation version, actor, timestamps, approval chain, ledger postings, provider references and transaction hash where applicable.
12. **MAC integration:** all provider credentials, signing keys and webhook secrets managed through MAC-approved vault procedures; never stored in source code, partner-facing logs or ordinary application configuration.

### Automated payout lifecycle

`Agreement approved → Partner due diligence → Funding settled → Revenue/cost period closed → Ledger reconciled → ROI calculated → Compliance/contract gates → Payout authorised → Provider executes → Confirmation reconciled → Partner statement`

Hard stops:
- incomplete identity, beneficial ownership, sanctions or jurisdiction checks;
- agreement unsigned, expired, disputed or inconsistent with the calculation;
- unreconciled cash, negative distributable cash or missing cost evidence;
- unapproved wallet/network/asset or recent wallet change;
- contract cap exceeded, payout below threshold or reserve breach;
- suspicious activity, sanctions alert, provider rejection or legal hold;
- ledger imbalance, duplicate idempotency key or missing approvals.

Use automatic scheduling for eligible, verified payouts. For high-value or anomalous payouts, require dual control and/or human release. Partner must be able to opt for bank payout where supported; do not force crypto. A wallet address alone does not establish beneficiary identity or legal entitlement.

### Wallet payout security

- Partner chooses a supported network and asset under the signed agreement.
- Verify control of the wallet (e.g. cryptographic signature where technically appropriate) and verify that the wallet is not a sanctioned or high-risk address using a qualified provider.
- Bind wallet to verified legal beneficiary; use step-up authentication and a cooling-off period for changes.
- Show a human-readable payout preview: beneficiary, destination, network, token, amount, fees, exchange rate, deductions and final amount.
- Use allow-listed destinations, multi-approval for treasury/signing authority, rate limits, idempotency and transaction simulation.
- Execute through an appropriately authorised payment or crypto-asset service provider; do not make AMMB an unlicensed custodian, exchange or money transmitter.
- Reconcile provider status and on-chain transaction finality before marking paid. A submitted transaction is not a completed payout.
- Never store seed phrases or private keys in application DB, MAC plaintext fields, GitHub or logs. Use institutional custody/HSM/MPC or provider-managed signing subject to legal review.

## 5. Regulatory and legal gates

This is a global product design, not a substitute for country-specific legal advice. Before any ROI-bearing offer, determine the legal nature of the instrument and the countries where the issuer, partner and solicitation are located.

- **EU crowdfunding:** Regulation (EU) 2020/1503 provides an authorisation framework for business investment/lending crowdfunding providers and requires fair, clear and non-misleading disclosures, risk warnings and investor protections. Do not assume AMMB can operate such a platform without authorisation or a regulated partner. Sources: https://eur-lex.europa.eu/eli/reg/2020/1503/oj/eng and https://www.esma.europa.eu/esmas-activities/investors-and-issuers/investment-services-and-crowdfunding
- **US securities:** an arrangement marketed as an investment with expectation of profits from others' managerial efforts may be a security/investment contract, including some crypto-linked arrangements. A fixed return does not by itself avoid securities treatment. Source: https://www.sec.gov/resources-small-businesses/capital-raising-building-blocks/transactions-involving-crypto-assets
- **EU crypto services:** MiCA imposes authorisation, organisational, conduct, risk disclosure and AML/CTF obligations on covered crypto-asset issuers/service providers. Custody has specific contractual, recordkeeping, safeguarding and segregation duties. Sources: https://finance.ec.europa.eu/digital-finance/crypto-assets_en and https://www.esma.europa.eu/publications-and-data/interactive-single-rulebook/mica/article-75-providing-custody-and
- **Payments:** PSD2 contains authorisation and safeguarding requirements for payment institutions; do not hold or move third-party funds as an unlicensed payment service. Source: https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=CELEX%3A32015L2366
- **Virtual assets globally:** FATF standards include risk-based CDD, recordkeeping, suspicious transaction reporting and originator/beneficiary information requirements for covered VASPs and transfers. Country implementation varies. Sources: https://www.fatf-gafi.org/en/topics/virtual-assets.html and https://www.fatf-gafi.org/en/publications/Fatfrecommendations/targeted-updated-virtualassets-vasps-2026.html
- **Payout providers:** marketplace payout products can support connected-account onboarding, identity/KYC checks, split payments, payout scheduling and reconciliation, but provider country coverage, permitted use, account model, asset support and contractual allocation must be verified for AMMB's actual legal entities and markets. Example provider reference: https://stripe.com/connect/features and https://stripe.com/en-es/connect

Also assess local company law, lending/usury limits, securities/collective investment rules, financial promotions, consumer protection, tax withholding/reporting, VAT/GST, sanctions, AML/CTF, privacy/data protection, exchange controls, charitable solicitation, grant restrictions, accounting and insolvency treatment. Have counsel review each product and launch jurisdiction.

## 6. Phased implementation

**Phase 0 — Research and decision (before taking ROI-bearing money)**
- Choose the AMMB contracting/operating entity/entities and target markets.
- Map each partner instrument to its legal classification by jurisdiction.
- Decide whether investment is out of scope initially or delivered through an authorised intermediary.
- Build market sizing, competitor pricing, willingness-to-pay interviews, delivery-cost model and 3-year base/downside/upside financial model.
- Draft package terms, disclosures, accounting policy, partner due diligence and complaints process.

**Phase 1 — Non-investment support programme**
- Launch donation, grant, sponsorship and milestone support workflows with restricted-fund accounting.
- Provide partner portal, receipts, deliverable tracking and impact reports.
- No ROI promises or investment language.

**Phase 2 — Internal finance and ROI shadow ledger**
- Implement project cost centres, double-entry journal, revenue attribution, calculation engine and reproducible statements.
- Run in shadow mode against reconciled data; no partner payouts.
- Validate formula with independent finance review and adversarial tests.

**Phase 3 — Regulated payment/payout integration**
- Select authorised provider(s) per geography and payout rail.
- Complete KYC/KYB, AML, sanctions, tax, wallet proof, custody and safeguarding design.
- Pilot low-risk payments and test refunds, chargebacks, duplicate events, failed payouts, wallet changes and reconciliation.

**Phase 4 — ROI-bearing capital instrument (only after legal sign-off)**
- Launch only a jurisdiction-approved contract/product, through the appropriate authorised structure.
- Enable automated calculation and payout only for signed agreements and verified partners.
- Audit calculations, disclosures, conflicts, reserves, loss handling and partner statements.

**Phase 5 — Global scale**
- Country-specific legal and payment-provider matrix, local currency support, tax reporting, monitoring, external audit, incident response and orderly wind-down.

## 7. Required acceptance criteria

- No ROI package is marketed before legal classification and approved disclosures.
- No partner funds accepted without a verified legal entity, purpose and signed terms.
- Every contribution and payout reconciles to a double-entry ledger and bank/provider statement.
- Restricted grant/sponsorship money is not used to pay investment returns.
- ROI calculation is deterministic, versioned, reproducible and explainable line by line.
- No guaranteed return; downside, zero-return and loss scenarios disclosed.
- Partner's wallet belongs to the verified beneficiary and is verified for the correct chain/asset.
- Payout provider is authorised for the service and relevant geography; AMMB does not custody client assets or operate a payment service without required authorisation.
- Duplicate, replayed, altered or stale events cannot create a second payout.
- Dual control, idempotency, limits, monitoring, sanctions screening, tax handling and independent reconciliation are tested.
- Partner can dispute a statement and request correction; historical ledger entries are not silently edited.
- Independent legal, accounting, security and financial control sign-off before production launch.

## 8. Research still required — do not call this "deepest global research complete"

The present document is a first global desk-research baseline, not a final global feasibility study. Open research tasks:
1. Country-by-country regulatory matrix for Africa, EU/EEA, UK, US, Canada, GCC, South and Southeast Asia.
2. Country-level payment provider availability, payout rails, wallet/asset support, fees, FX, settlement, limits and restricted business categories.
3. Market sizing and competitor pricing for each AMMB revenue stream.
4. Demand interviews with members, chapters, NGOs, Islamic institutions, merchants, developers and prospective funders.
5. Legal/tax analysis of donation, grant, sponsorship, revenue share, debt, equity, profit participation and token-linked structures, including Shariah review where the product is represented as Shariah-compliant.
6. Unit economics and 36-month scenarios with sensitivity to user growth, conversion, churn, fraud, support costs, payment costs and geographic mix.
7. Partner package contribution bands and benefits backed by actual budgets and outcomes.
8. Accounting, audit, tax reporting, withholding, refund and insolvency/wind-down procedures.

## Decision requested for governance (not required to proceed with research)

Default safe path: implement non-investment grant/donation/sponsorship support first, build the internal ledger and ROI shadow calculator, and keep actual ROI-bearing offers and wallet payouts disabled until jurisdictional legal approval and a regulated payout architecture are in place.
