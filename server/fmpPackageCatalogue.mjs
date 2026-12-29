const SUPPORT_PACKAGES = [
  { id: "community-supporter", name: "Community Supporter", family: "non_return", catalogueStatus: "active", publicListing: true, enquiryEnabled: true, contributionAcceptance: false, financialReturn: false, benefits: ["optional acknowledgement", "supporter updates", "impact briefings"] },
  { id: "founding-patron", name: "Founding Patron", family: "non_return", catalogueStatus: "active", publicListing: true, enquiryEnabled: true, contributionAcceptance: false, financialReturn: false, benefits: ["optional recognition", "periodic impact briefings", "public-event invitations"] },
  { id: "programme-sponsor", name: "Programme Sponsor", family: "non_return", catalogueStatus: "active", publicListing: true, enquiryEnabled: true, contributionAcceptance: false, financialReturn: false, benefits: ["contracted programme branding", "campaign acknowledgement", "impact reporting"] },
  { id: "strategic-ecosystem-partner", name: "Strategic Ecosystem Partner", family: "non_return", catalogueStatus: "active", publicListing: true, enquiryEnabled: true, contributionAcceptance: false, financialReturn: false, benefits: ["co-designed programmes", "integration collaboration", "training and approved referrals"] },
  { id: "institutional-foundation-grant", name: "Institutional / Foundation Grant", family: "non_return", catalogueStatus: "active", publicListing: true, enquiryEnabled: true, contributionAcceptance: false, financialReturn: false, benefits: ["milestone reporting", "restricted-budget reporting", "proportionate audit evidence"] },
  { id: "in-kind-technology-partner", name: "In-kind / Technology Partner", family: "non_return", catalogueStatus: "active", publicListing: true, enquiryEnabled: true, contributionAcceptance: false, financialReturn: false, benefits: ["agreed technical collaboration", "service or credit acknowledgement"] },
];

const INVESTMENT_INSTRUMENTS = [
  { id: "equity", name: "Equity Investment", family: "investment_financing", catalogueStatus: "active_internal", publicListing: false, enquiryEnabled: false, offerEnabled: false, onboardingEnabled: false, payoutEnabled: false, approvalRequired: ["entity_and_securities_review", "investor_eligibility", "disclosure_approval", "tax_and_accounting_policy"] },
  { id: "revenue-participation", name: "Revenue Participation", family: "investment_financing", catalogueStatus: "active_internal", publicListing: false, enquiryEnabled: false, offerEnabled: false, onboardingEnabled: false, payoutEnabled: false, approvalRequired: ["jurisdictional_instrument_classification", "eligible_receipts_definition", "contract_and_cap_review", "tax_and_provider_approval"] },
  { id: "profit-sharing", name: "Profit-sharing Partnership", family: "investment_financing", catalogueStatus: "active_internal", publicListing: false, enquiryEnabled: false, offerEnabled: false, onboardingEnabled: false, payoutEnabled: false, approvalRequired: ["accounting_policy", "distributable_profit_definition", "loss_and_reserve_policy", "legal_and_tax_review"] },
  { id: "islamic-participatory-finance", name: "Mudaraba / Musharaka Participatory Finance", family: "investment_financing", catalogueStatus: "active_internal", publicListing: false, enquiryEnabled: false, offerEnabled: false, onboardingEnabled: false, payoutEnabled: false, approvalRequired: ["instrument_specific_sharia_review", "local_legal_review", "profit_and_loss_allocation", "accounting_and_tax_review"] },
  { id: "loan-debt", name: "Loan / Debt Financing", family: "investment_financing", catalogueStatus: "active_internal", publicListing: false, enquiryEnabled: false, offerEnabled: false, onboardingEnabled: false, payoutEnabled: false, approvalRequired: ["lending_authorisation_review", "pricing_and_interest_review", "consumer_or_business_credit_review", "tax_and_accounting_review"] },
  { id: "recoverable-grant", name: "Recoverable Grant", family: "investment_financing", catalogueStatus: "active_internal", publicListing: false, enquiryEnabled: false, offerEnabled: false, onboardingEnabled: false, payoutEnabled: false, approvalRequired: ["repayment_trigger_and_terms", "grant_or_investment_classification", "accounting_and_tax_review", "jurisdictional_legal_review"] },
];

function cloneFreeze(value) {
  if (Array.isArray(value)) return Object.freeze(value.map(cloneFreeze));
  if (value && typeof value === "object") {
    const copy = Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneFreeze(item)]));
    return Object.freeze(copy);
  }
  return value;
}

/** Catalogue activation only; never grants permission to collect funds or offer investments. */
export function getFmpPackageCatalogue() {
  return cloneFreeze({
    schemaVersion: 1,
    supportPackages: SUPPORT_PACKAGES,
    investmentInstruments: INVESTMENT_INSTRUMENTS,
    controls: {
      realContributionAcceptance: false,
      investmentSolicitation: false,
      investorOnboarding: false,
      roiEntitlementPosting: false,
      walletRegistration: false,
      automatedPayouts: false,
      legalAndComplianceGateRequired: true,
    },
  });
}
